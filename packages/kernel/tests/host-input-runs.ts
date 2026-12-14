/**
 * HOST-INPUT-01: one run per row of `host-input-cases.json`, which was committed before this runner
 * (design 01 §8.1-§8.7). Each run builds the row's fixture, makes the row's call, and returns the row's
 * observation in the manifest's grammar; `host-input-cases.test.ts` compares it with the committed text.
 *
 * Fixture letters follow the manifest: F0 and F1 are `admission-runs.ts`'s; FO has the first exchange open
 * with no Outcome; FC has E created and not dispatched; FA and FH add one more Execution. `state=` compares
 * E's counters, the policy version, the dispatch epoch and the pending lists (`countersOf`), read from the
 * live state the fixture's coordinator writes.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInContext, createContext } from "node:vm";

import type { AuthenticatedCaller, ExecutionView, RefusalRecord, Result, SubmissionGrant } from "../src/index.ts";
import type { Approver, ConsentAnswer, DispatchOwner, EffectKey, WithdrawAnswer } from "../src/effect-mode.ts";
import { KernelState } from "../src/state.ts";
import { copyInputEntry, parseCopiedBytes } from "../src/host-input.ts";
import { approver, countersOf, F1, fixture, keyOf, kit, probe, refusalText, stateText, type Counters, type Fixture, type FixtureOptions } from "./admission-runs.ts";
import { counter, countingGetter, countingProxy, countingSetter, type Counter } from "./counting.ts";
import { author, bytes, effectKernel, envelope, type EffectKernel, type Open } from "./effects-kit.ts";
import { accepted, revokedProxy } from "./harness.ts";

const TESTS = dirname(fileURLToPath(import.meta.url));

export interface HostInputRow {
  readonly criterion: string;
  readonly setup: string;
  readonly call: string;
  readonly expect: string;
  readonly observation: string;
}

export const HOST_INPUT_CASES: { readonly rows: Readonly<Record<string, HostInputRow>> } = JSON.parse(readFileSync(resolve(TESTS, "host-input-cases.json"), "utf8"));

// -- Fixtures -----------------------------------------------------------------------------------------------------

/** A fixture with the live state its coordinator writes, and the labels its Execution IDs print as. */
interface Tracked {
  readonly env: EffectKernel;
  readonly state: KernelState;
  readonly executionId: string;
  readonly labels: Record<string, string>;
  readonly fx: Fixture | null;
  readonly open: Open | null;
}

/** Runs `make` while capturing the `KernelState` its coordinator writes first (as `trackedFixture` does). */
function tracking<T>(make: () => T): { readonly made: T; readonly state: KernelState } {
  const apply = KernelState.prototype.apply;
  let state: KernelState | undefined;
  KernelState.prototype.apply = function (plan) {
    state ??= this;
    apply.call(this, plan);
  };
  try {
    const made = make();
    assert.ok(state, "the fixture wrote state");
    return { made, state };
  } finally {
    KernelState.prototype.apply = apply;
  }
}

const fromFixture = (options: FixtureOptions): Tracked => {
  const { made: fx, state } = tracking(() => fixture(options));
  return { env: fx.env, state, executionId: fx.executionId, labels: { [fx.executionId]: "E" }, fx, open: fx.open };
};

const F0 = (): Tracked => fromFixture({});
const FF1 = (): Tracked => fromFixture(F1);
const FO = (): Tracked => fromFixture({ outcome: false });

const CREATE = (creationKey: string, scope = "tenant-a") => ({
  creationKey,
  scope,
  definitionRevision: "weekly-report@3",
  runtimeContractRevision: "runtime-contract@1",
  progressCodec: "inline-json@1",
  authorityContext: bytes({ tenant: "a" }),
  initialInput: { kind: "application.request", payload: bytes({ text: "week 37" }) },
});

function FC(): Tracked {
  const { made, state } = tracking(() => {
    const env = effectKernel();
    const created = accepted(env.kernel.createExecution(author, CREATE("report-17")));
    return { env, executionId: created.executionId };
  });
  return { env: made.env, state, executionId: made.executionId, labels: { [made.executionId]: "E" }, fx: null, open: null };
}

/** F0 plus one more Execution in `scope`, created by `{namespace, scopes [scope]}`. */
function plus(label: string, namespace: string, scope: string): () => Tracked & { readonly other: string } {
  return () => {
    const base = F0();
    const created = accepted(base.env.kernel.createExecution({ namespace, scopes: [scope] }, CREATE(`other-${label}`, scope)));
    return { ...base, labels: { ...base.labels, [created.executionId]: label }, other: created.executionId };
  };
}
const FA = plus("Ea", "app-a", "a");
const FH = plus("Eb", "app-b", "tenant-b");

// -- The grammar --------------------------------------------------------------------------------------------------

const asCaller = (value: unknown): AuthenticatedCaller => value as AuthenticatedCaller;
const asApprover = (value: unknown): Approver => value as Approver;

/** A thrown error: `threw:<constructor>[<message>]`. */
const thrown = (error: unknown): string => (error instanceof Error ? `threw:${error.constructor.name}[${error.message}]` : `threw:${String(error)}`);

const resultText = (t: Tracked, result: Result<unknown, RefusalRecord>, accept: (value: never) => string): string =>
  result.ok ? accept(result.value as never) : refusalText(result.error, t.labels);

const viewText = (view: ExecutionView): string => `accepted:${view.state}`;

const consentAnswer = (answer: ConsentAnswer): string => (answer.accepted ? `${answer.repeated ? "repeat:" : ""}${answer.consent.decision}@${answer.consent.position}` : answer.reason);
const withdrawAnswer = (answer: WithdrawAnswer): string =>
  answer.withdrawn ? `${answer.repeated ? "wd-repeat" : "wd"}@${answer.withdrawal.position}` : answer.reason;

const consentBy = (result: Result<ConsentAnswer, RefusalRecord>): string => (result.ok && result.value.accepted ? result.value.consent.approver : "-");
const withdrawBy = (result: Result<WithdrawAnswer, RefusalRecord>): string => (result.ok && result.value.withdrawn ? result.value.withdrawal.withdrawer : "-");

/**
 * One call measured in the manifest's common fields: `ans`, optionally `by`, then `reads`, `state` and
 * `next` (or the subset the row names).
 */
function measured(
  t: Tracked,
  count: Counter,
  call: () => { readonly ans: string; readonly by?: string },
  fields: { readonly state?: boolean; readonly next?: boolean | "-" } = {},
): string {
  const before: Counters = countersOf(t.env, t.state, t.executionId);
  let outcome: { readonly ans: string; readonly by?: string };
  try {
    outcome = call();
  } catch (error) {
    outcome = { ans: thrown(error) };
  }
  const reads = count.reads;
  const parts = [`ans=${outcome.ans}`];
  if (outcome.by !== undefined) parts.push(`by=${outcome.by}`);
  parts.push(`reads=${reads}`);
  if (fields.state !== false) parts.push(`state=${stateText(before, countersOf(t.env, t.state, t.executionId))}`);
  if (fields.next === "-") parts.push("next=-");
  else if (fields.next !== false) parts.push(`next=${probe(t.fx ?? probeHolder(t))}`);
  return parts.join("; ");
}

/** The probe needs only `env` and `executionId`. */
const probeHolder = (t: Tracked): Fixture => ({ env: t.env, executionId: t.executionId }) as unknown as Fixture;

const inspectCall = (t: Tracked, who: unknown, executionId = t.executionId) => () => ({ ans: resultText(t, t.env.kernel.inspect(asCaller(who), executionId), viewText) });

const consentCall = (t: Tracked, who: unknown) => () => {
  const fx = t.fx as Fixture;
  const result = t.env.facade.decideConsent(asApprover(who), { ...keyOf(fx), contract: kit(fx), decision: "approve" });
  return { ans: resultText(t, result, consentAnswer), by: consentBy(result) };
};

const withdrawCall = (t: Tracked, who: unknown) => () => {
  const result = t.env.facade.withdrawEffect(asCaller(who), keyOf(t.fx as Fixture));
  return { ans: resultText(t, result, withdrawAnswer), by: withdrawBy(result) };
};

const recoverCall = (t: Tracked, request: unknown, who: unknown = author, executionId = t.executionId) => () => ({
  ans: resultText(t, t.env.kernel.recoverExecution(asCaller(who), executionId, request as never), () => "accepted"),
});

const RUNS: Record<string, () => string> = {};

// -- HI-3: the shapes a plain caller may take --------------------------------------------------------------------

/** A class instance whose constructor assigns every member of `values`. */
function instanceOf(values: Readonly<Record<string, unknown>>): object {
  class Caller {
    constructor() {
      for (const [key, value] of Object.entries(values)) (this as Record<string, unknown>)[key] = value;
    }
  }
  return new Caller();
}

/** An instance whose constructor assigns every member but `namespace`, which is a counting getter on its prototype. */
function getterInstance(values: Readonly<Record<string, unknown>>, count: Counter): object {
  class Caller {
    constructor() {
      for (const [key, value] of Object.entries(values)) if (key !== "namespace") (this as Record<string, unknown>)[key] = value;
    }
  }
  countingGetter(Caller.prototype, "namespace", values.namespace, count);
  return new Caller();
}

const SHAPES: Readonly<Record<string, (values: Readonly<Record<string, unknown>>, count: Counter) => unknown>> = {
  frozen: (values) => Object.freeze({ ...values }),
  literal: (values) => ({ ...values }),
  class: (values) => instanceOf(values),
  getter: (values, count) => getterInstance(values, count),
  proxy: (values, count) => countingProxy({ ...values }, count),
  inherited: (values) => Object.create({ ...values }) as object,
};
for (const [shape, make] of Object.entries(SHAPES)) {
  RUNS[`HI3-consent-${shape}`] = () => {
    const t = FF1();
    const count = counter();
    return measured(t, count, consentCall(t, make(approver as unknown as Record<string, unknown>, count)));
  };
  RUNS[`HI3-withdraw-${shape}`] = () => {
    const t = F0();
    const count = counter();
    return measured(t, count, withdrawCall(t, make(author as unknown as Record<string, unknown>, count)));
  };
}

// -- HI01-CHK-01: Proxies anywhere a holder is read ----------------------------------------------------------------

RUNS["C01-options-callable-proxy"] = () => {
  const t = FC();
  const count = counter();
  const options = countingProxy(function options() {}, count);
  return measured(t, count, () => ({ ans: resultText(t, t.env.kernel.dispatch(author, t.executionId, options as never), () => "accepted") }), { next: "-" });
};

RUNS["C01-available-revoked-proxy"] = () => {
  const t = F0();
  return measured(t, counter(), recoverCall(t, { activationId: t.open?.activationId, available: revokedProxy() }));
};

RUNS["C01-available-array-proxy"] = () => {
  const t = F0();
  const count = counter();
  return measured(t, count, recoverCall(t, { activationId: t.open?.activationId, available: countingProxy([], count) }));
};

RUNS["C01-initial-callable-proxy"] = () => {
  const t = F0();
  const count = counter();
  const request = { ...CREATE("host-input"), initialInput: countingProxy(function initial() {}, count) };
  return measured(t, count, () => ({ ans: resultText(t, t.env.kernel.createExecution(author, request as never), () => "accepted") }));
};

const AUTHOR_MEMBERS = (): Record<string, unknown> => ({
  namespace: author.namespace,
  scopes: [...author.scopes],
  controlScopes: [...(author.controlScopes ?? [])],
  cancelScopes: [...(author.cancelScopes ?? [])],
});

RUNS["C01-caller-proxy-prototype"] = () => {
  const t = F0();
  const count = counter();
  return measured(t, count, inspectCall(t, Object.create(countingProxy({}, count)) as object));
};

RUNS["C01-caller-proxy-prototype-all-own"] = () => {
  const t = F0();
  const count = counter();
  return measured(t, count, inspectCall(t, Object.setPrototypeOf(AUTHOR_MEMBERS(), countingProxy({}, count)) as object));
};

RUNS["C01-setter-only"] = () => {
  const t = F0();
  const count = counter();
  const { cancelScopes: _cancel, ...rest } = AUTHOR_MEMBERS();
  return measured(t, count, inspectCall(t, countingSetter(rest, "cancelScopes", count)));
};

RUNS["C01-hole-counting-getter"] = () => {
  const t = F0();
  const count = counter();
  const scopes: string[] = [];
  scopes[1] = "tenant-a";
  Object.setPrototypeOf(scopes, countingGetter(Object.create(Array.prototype) as object, 0, "tenant-a", count));
  return measured(t, count, inspectCall(t, { ...AUTHOR_MEMBERS(), scopes }));
};

RUNS["C01-dense-proxy-prototype-list"] = () => {
  const t = F0();
  const count = counter();
  const scopes = Object.setPrototypeOf(["tenant-a"], countingProxy([], count)) as string[];
  return measured(t, count, inspectCall(t, { ...AUTHOR_MEMBERS(), scopes }));
};

// The 017 limit (owner choice 02): a vm global is not a Proxy to `util.types.isProxy`, and asking it for an
// own descriptor runs the sandbox's traps. The row records that the copy accepts it and the traps ran.
RUNS["C01-vm-global"] = () => {
  const t = F0();
  const count = counter();
  const sandbox = countingProxy(AUTHOR_MEMBERS(), count);
  // `this` at a script's top level is the global; reading `globalThis` would ask the sandbox for it.
  const global = runInContext("this", createContext(sandbox)) as object;
  count.reads = 0;
  const text = measured(t, count, inspectCall(t, global));
  return text.replace(/reads=(\d+)/, (_all, reads: string) => `traps-ran=${Number(reads) > 0 ? "yes" : "no"}`);
};

// -- HI01-CHK-02: plain shapes keep their base issues; byte roots are owned ---------------------------------------

const AVAILABLE: Readonly<Record<string, () => unknown>> = {
  array: () => [],
  empty: () => ({}),
  "own-undefined": () => ({ definitionRevisions: undefined, runtimeContractRevisions: undefined, progressCodecs: undefined }),
  "bad-roots": () => ({ definitionRevisions: 1, runtimeContractRevisions: "x", progressCodecs: null }),
  "malformed-bytes": () => ({ definitionRevisions: new Uint8Array([123]), runtimeContractRevisions: bytes(["runtime-contract@1"]), progressCodecs: new Uint8Array([255]) }),
};
for (const [name, make] of Object.entries(AVAILABLE)) {
  RUNS[`C02-available-${name}`] = () => {
    const t = F0();
    return measured(t, counter(), recoverCall(t, { activationId: t.open?.activationId, available: make() }));
  };
}

for (const [name, initialInput] of [["function", () => function initial() {}], ["null", () => null]] as const) {
  RUNS[`C02-initial-${name}`] = () => {
    const t = F0();
    const request = { ...CREATE("host-input"), initialInput: initialInput() };
    return measured(t, counter(), () => ({ ans: resultText(t, t.env.kernel.createExecution(author, request as never), () => "accepted") }));
  };
}

RUNS["C02-payload-proxy"] = () => {
  const t = F0();
  const count = counter();
  const request = { destination: t.executionId, requestKey: "x", kind: "application.note", payload: countingProxy(bytes({ x: 1 }), count) };
  return measured(t, count, () => ({ ans: resultText(t, t.env.kernel.submitInput(author, request as never), () => "accepted") }));
};

RUNS["C02-authority-proxy"] = () => {
  const t = F0();
  const count = counter();
  const request = { ...CREATE("host-input"), authorityContext: countingProxy(bytes({ tenant: "a" }), count) };
  return measured(t, count, () => ({ ans: resultText(t, t.env.kernel.createExecution(author, request as never), () => "accepted") }));
};

// The intermediate copy owns its bytes: overwriting the host array after the copy changes nothing parsed.
RUNS["C02-bytes-owned"] = () => {
  const host = bytes({ a: 1 });
  const copied = copyInputEntry(author, { destination: "E", requestKey: "x", kind: "application.note", payload: host });
  assert.ok(copied.ok);
  host.set(bytes({ a: 2 }));
  const parsed = parseCopiedBytes(copied.given.payload);
  assert.ok(parsed.ok);
  return `parsed=${parsed.value.canonical}; host-changed=${new TextDecoder().decode(host) === '{"a":2}' ? "yes" : "no"}`;
};

// -- HI01-CHK-03: the policy scalars -------------------------------------------------------------------------------

const policyRemove = (scope: (count: Counter) => unknown, ruleId: (count: Counter) => unknown) => () => {
  const t = F0();
  const count = counter();
  const change = t.env.facade.removePolicyRule(scope(count) as string, ruleId(count) as string);
  assert.ok(!change.accepted);
  return `ans=refused ${change.code} @${change.path} ver=${t.env.facade.inspectPolicy("tenant-a").version}; reads=${count.reads}`;
};
RUNS["C03-remove-scope-proxy"] = policyRemove((count) => countingProxy({}, count), () => "allow-report");
RUNS["C03-remove-scope-number"] = policyRemove(() => 7, () => "allow-report");
RUNS["C03-remove-ruleId-object"] = policyRemove(() => "tenant-a", (count) => ({ toString: () => (count.reads++, "allow-report") }));

const policyInspect = (scope: (count: Counter) => unknown) => () => {
  const t = F0();
  const count = counter();
  let ans: string;
  try {
    t.env.facade.inspectPolicy(scope(count) as string);
    ans = "accepted";
  } catch (error) {
    ans = thrown(error);
  }
  return `ans=${ans}; reads=${count.reads}`;
};
RUNS["C03-inspect-scope-proxy"] = policyInspect((count) => countingProxy({}, count));
RUNS["C03-inspect-scope-surrogate"] = policyInspect(() => "\ud800");

// -- HI01-CHK-05: the entry instant --------------------------------------------------------------------------------

/** A plain unfrozen caller with control power. */
const controller = (namespace: string): { namespace: string; scopes: string[]; controlScopes: string[] } => ({ namespace, scopes: ["tenant-a"], controlScopes: ["tenant-a"] });

const grantOf = (t: Tracked): SubmissionGrant => (t.open as Open).grant;

/** What two runs must share: the answer, the records, the receipt, the epoch, the grants and the deliveries. */
function observable(t: Tracked, answer: unknown): string {
  const view = accepted(t.env.kernel.inspect(author, t.executionId));
  return JSON.stringify({ answer, view, epoch: t.state.dispatch.epoch, deliveries: t.env.driver.seen, grants: t.env.driver.submissions });
}

/** Runs `row` twice, mutating once; the row holds when the mutated run's observable equals the plain one's. */
function twin(row: (mutate: boolean) => { readonly text: string; readonly observable: string }): string {
  const mutated = row(true);
  const plain = row(false);
  return `${mutated.text}; equals-unmutated=${mutated.observable === plain.observable ? "yes" : "no"}`;
}

const protocolFailure = (t: Tracked, who: unknown): void => {
  const open = t.open as Open;
  accepted(t.env.kernel.reportProtocolFailure(asCaller(who), t.executionId, { activationId: open.activationId, writerEpoch: open.writerEpoch, diagnostic: "x" }));
};

const namespaces = (t: Tracked): string => accepted(t.env.kernel.inspect(author, t.executionId)).recoveryHistory.map((record) => record.actorNamespace).join(",");

RUNS["TK-HOLD-NS"] = () =>
  twin((mutate) => {
    const t = FO();
    const actor = controller("A");
    protocolFailure(t, actor);
    let calls = 0;
    t.env.driver.isSafeToReplace = () => {
      calls += 1;
      if (mutate) actor.namespace = "B";
      return true;
    };
    const open = t.open as Open;
    const answer = accepted(t.env.kernel.requestTakeover(asCaller(actor), t.executionId, { activationId: open.activationId, writerEpoch: open.writerEpoch }));
    return { text: `holds=${namespaces(t)}; callback=${calls}`, observable: observable(t, answer) };
  });

RUNS["TK-REQ-MUT"] = () =>
  twin((mutate) => {
    const t = FO();
    protocolFailure(t, author);
    const open = t.open as Open;
    const request = { activationId: open.activationId, writerEpoch: open.writerEpoch };
    let calls = 0;
    t.env.driver.isSafeToReplace = () => {
      calls += 1;
      if (mutate) {
        request.activationId = "activation-forged";
        request.writerEpoch = 7;
      }
      return true;
    };
    const answer = accepted(t.env.kernel.requestTakeover(author, t.executionId, request));
    return { text: `callback=${calls}`, observable: observable(t, answer) };
  });

RUNS["OUT-ID-SCOPES"] = () =>
  twin((mutate) => {
    const t = FO();
    const actor = controller("A");
    const parts = envelope(t.open as Open) as unknown as Record<string, unknown>;
    let getter = 0;
    const executionId = parts.executionId;
    const outcome = { ...parts };
    Object.defineProperty(outcome, "executionId", {
      get() {
        getter += 1;
        if (mutate) actor.scopes = [];
        return executionId;
      },
      enumerable: true,
      configurable: true,
    });
    const answer = accepted(t.env.kernel.submitOutcome(asCaller(actor), outcome as never, grantOf(t)));
    return { text: `getter=${getter}`, observable: observable(t, answer) };
  });

/** FO with a code hold and a protocol-failure hold, both entered by author; then an Outcome by X ends both. */
function lateNamespace(via: "getter" | "clock") {
  return twin((mutate) => {
    const actor = controller("A");
    const armed = { on: false, mutated: 0 };
    const clock = {
      now: (): number => {
        if (via === "clock" && armed.on) {
          armed.on = false;
          armed.mutated += 1;
          if (mutate) actor.namespace = "B";
        }
        return 0;
      },
    };
    return lateNamespaceRun(via, mutate, actor, armed, clock);
  });
}

function lateNamespaceRun(
  via: "getter" | "clock",
  mutate: boolean,
  actor: { namespace: string; scopes: string[]; controlScopes: string[] },
  armed: { on: boolean; mutated: number },
  clock: { readonly now: () => number },
): { readonly text: string; readonly observable: string } {
  const { made, state } = tracking(() => {
    const env = effectKernel({ clock });
    const created = accepted(env.kernel.createExecution(author, CREATE("report-17")));
    const dispatched = accepted(env.kernel.dispatch(author, created.executionId, { bound: 8 }));
    return { env, executionId: created.executionId, dispatched };
  });
  const open: Open = {
    executionId: made.executionId,
    activationId: made.dispatched.activationId,
    writerEpoch: made.dispatched.writerEpoch,
    baseProgressRevision: made.dispatched.baseProgressRevision,
    grant: grantFor(made.env, made.dispatched.activationId),
  } as Open;
  const t: Tracked = { env: made.env, state, executionId: made.executionId, labels: {}, fx: null, open };
  const empty = { definitionRevisions: bytes([]), runtimeContractRevisions: bytes([]), progressCodecs: bytes([]) };
  accepted(t.env.kernel.recoverExecution(author, t.executionId, { activationId: open.activationId, available: empty }));
  protocolFailure(t, author);
  const outcome =
    via === "clock"
      ? envelope(open, { next: { step: "await", wait: { subscriptions: [{ subscriptionClass: "editor-correction" }], deadline: 100 } } })
      : (() => {
          const plain = envelope(open) as unknown as Record<string, unknown>;
          const nextStep = plain.next;
          const copy = { ...plain };
          Object.defineProperty(copy, "next", {
            get() {
              armed.mutated += 1;
              if (mutate) actor.namespace = "B";
              return nextStep;
            },
            enumerable: true,
            configurable: true,
          });
          return copy;
        })();
  armed.on = true;
  const answer = accepted(t.env.kernel.submitOutcome(asCaller(actor), outcome as never, open.grant));
  armed.on = false;
  const ended = accepted(t.env.kernel.inspect(author, t.executionId))
    .recoveryHistory.filter((record) => record.transition === "ended_by_outcome")
    .map((record) => record.actorNamespace);
  return { text: `ended=${ended.join(",")}; mutated=${armed.mutated}`, observable: observable(t, answer) };
}

const grantFor = (env: EffectKernel, activationId: string): SubmissionGrant => {
  const grant = [...env.driver.submissions].reverse().find((candidate) => candidate.activationId === activationId);
  assert.ok(grant);
  return grant;
};

RUNS["OUT-NS-LATE-GETTER"] = () => lateNamespace("getter");
RUNS["OUT-NS-LATE-CLOCK"] = () => lateNamespace("clock");

RUNS["ATTR-LATE"] = () => {
  const t = FF1();
  const fx = t.fx as Fixture;
  const x: Record<string, unknown> = { ...(approver as unknown as Record<string, unknown>), namespace: "A" };
  const answers: string[] = [];
  const consent = () => t.env.facade.decideConsent(asApprover(x), { ...keyOf(fx), contract: kit(fx), decision: "approve" });
  const first = accepted(consent());
  assert.ok(first.accepted);
  answers.push(consentAnswer(first));
  const withdrawn = accepted(t.env.facade.withdrawEffect(asCaller(x), keyOf(fx)));
  assert.ok(withdrawn.withdrawn);
  answers.push(withdrawAnswer(withdrawn));
  x.namespace = "B";
  x.scopes = [];
  const again = accepted(t.env.facade.decideConsent(approver, { ...keyOf(fx), contract: kit(fx), decision: "approve" }));
  assert.ok(again.accepted && again.consent === first.consent, "a repeated consent returns the original record");
  answers.push(`repeat:${consentAnswer(again).replace(/^repeat:/, "")}`);
  const withdrawAgain = accepted(t.env.facade.withdrawEffect(author, keyOf(fx)));
  assert.ok(withdrawAgain.withdrawn && withdrawAgain.withdrawal === withdrawn.withdrawal, "a repeated withdrawal returns the original record");
  answers.push(withdrawAnswer(withdrawAgain));
  const y = { namespace: "C", scopes: ["tenant-a"], cancelScopes: ["tenant-a"] };
  const cancelled = accepted(t.env.kernel.cancelExecution(asCaller(y), t.executionId));
  answers.push(cancelled.cancellation === null ? `unchanged:${cancelled.state}` : `cancelled@${cancelled.cancellation.position}`);
  y.namespace = "D";
  const effects = accepted(t.env.effects.inspectEffects(author, t.executionId));
  const view = accepted(t.env.kernel.inspect(author, t.executionId));
  const attribution = [effects.consents[0]?.approver, effects.withdrawals[0]?.withdrawer, view.cancellation?.actorNamespace].join("/");
  return `answers=${answers.join("|")}; attribution=${attribution}`;
};

// -- HI01-CHK-07: the first answer, in every channel, recording nothing --------------------------------------------

for (const [name, setup, target] of [
  ["visible", F0, (t: Tracked) => t.executionId],
  ["hidden", FH, (t: Tracked) => (t as Tracked & { other: string }).other],
  ["missing", F0, () => "execution-missing"],
] as const) {
  RUNS[`C07-proxy-request-${name}`] = () => {
    const t = setup();
    const count = counter();
    return measured(t, count, recoverCall(t, countingProxy({}, count), author, target(t)));
  };
}

RUNS["C07-proxy-request-powerless"] = () => {
  const t = F0();
  const count = counter();
  return measured(t, count, recoverCall(t, countingProxy({}, count), { namespace: "app-v", scopes: ["tenant-a"] }));
};

RUNS["C07-first-argument"] = () => {
  const t = F0();
  const count = counter();
  const { namespace: _namespace, ...rest } = AUTHOR_MEMBERS();
  return measured(t, count, recoverCall(t, countingProxy({}, count), countingGetter(rest, "namespace", "app-a", count)));
};

RUNS["C07-first-member"] = () => {
  const t = F0();
  const count = counter();
  const who = Object.assign(Object.create({ namespace: "app-a" }) as object, { scopes: countingProxy(["tenant-a"], count) });
  return measured(t, count, inspectCall(t, who));
};

for (const [name, key] of [
  ["proxy", (fx: Fixture, count: Counter) => countingProxy({ ...keyOf(fx) }, count)],
  ["plain", (fx: Fixture) => ({ ...keyOf(fx) })],
] as const) {
  RUNS[`C07-stale-${name}-key`] = () => {
    const t = F0();
    const fx = t.fx as Fixture;
    t.env.facade.claimDispatch();
    const count = counter();
    return measured(t, count, () => {
      const answer = t.env.facade.attemptEffect(fx.O1 as DispatchOwner, key(fx, count) as EffectKey);
      return { ans: answer.attempted ? "attempted" : answer.reason };
    });
  };
}

RUNS["C07-diagnostic-proxy"] = () => {
  const t = FO();
  const count = counter();
  const open = t.open as Open;
  const result = t.env.kernel.reportProtocolFailure(author, t.executionId, { activationId: open.activationId, writerEpoch: open.writerEpoch, diagnostic: countingProxy({}, count) as never });
  const ans = resultText(t, result, () => "accepted");
  const holds = accepted(t.env.kernel.inspect(author, t.executionId)).recoveryHolds.map((hold) => `${hold.cause}[${hold.reason}]`).join(",");
  return `ans=${ans}; holds=${holds}; reads=${count.reads}`;
};

RUNS["C07-function-bound"] = () => {
  const t = FC();
  const count = counter();
  const result = t.env.kernel.dispatch(author, t.executionId, { bound: function bound() {} as never });
  return `ans=${resultText(t, result, () => "accepted")}; reads=${count.reads}`;
};

const fireCall = (t: Tracked, key: unknown) => () => {
  const answer = t.env.kernel.fireTimer(key as never);
  return { ans: `${answer.result}[${answer.reason}]` };
};
RUNS["C07-fire-proxy"] = () => {
  const t = F0();
  const count = counter();
  return measured(t, count, fireCall(t, countingProxy({}, count)));
};
RUNS["C07-fire-accessor"] = () => {
  const t = F0();
  const count = counter();
  return measured(t, count, fireCall(t, countingGetter({ kind: "deadline", generation: 1 }, "executionId", "E", count)));
};

const visibleCall = (t: Tracked, who: unknown) => () => {
  t.env.kernel.visibleExecutions(asCaller(who));
  return { ans: "accepted" };
};
RUNS["C07-visible-proxy"] = () => {
  const t = F0();
  const count = counter();
  return measured(t, count, visibleCall(t, countingProxy(AUTHOR_MEMBERS(), count)));
};
RUNS["C07-visible-no-scopes"] = () => {
  const t = F0();
  return measured(t, counter(), visibleCall(t, { namespace: "app-a" }));
};

const inspectRow = (who: () => unknown) => () => {
  const t = F0();
  return measured(t, counter(), inspectCall(t, who()));
};
RUNS["C07-ns-missing"] = inspectRow(() => ({ scopes: ["tenant-a"] }));
RUNS["C07-ns-number"] = inspectRow(() => ({ ...AUTHOR_MEMBERS(), namespace: 7 }));
RUNS["C07-ns-null"] = inspectRow(() => ({ ...AUTHOR_MEMBERS(), namespace: null }));
RUNS["C07-primitive-caller"] = inspectRow(() => "app-a");
RUNS["C07-scopes-missing"] = inspectRow(() => ({ namespace: "app-a" }));
RUNS["C07-scopes-element"] = inspectRow(() => ({ ...AUTHOR_MEMBERS(), scopes: ["tenant-a", 7] }));
RUNS["C07-unused-power"] = inspectRow(() => ({ ...AUTHOR_MEMBERS(), controlScopes: "tenant-a" }));
RUNS["C07-own-undefined-power"] = inspectRow(() => ({ ...AUTHOR_MEMBERS(), cancelScopes: undefined }));
RUNS["C07-plain-odd"] = inspectRow(() => ({ namespace: "\ud800", scopes: ["tenant-a", "tenant-a"], controlScopes: [], cancelScopes: [] }));

RUNS["C07-ns-create-number"] = () => {
  const t = F0();
  return measured(t, counter(), () => ({ ans: resultText(t, t.env.kernel.createExecution(asCaller({ ...AUTHOR_MEMBERS(), namespace: 7 }), CREATE("host-input")), () => "accepted") }));
};

RUNS["C07-scopes-string"] = () => {
  const t = FA();
  return measured(t, counter(), inspectCall(t, { namespace: "app-a", scopes: "admin" }, t.other));
};

RUNS["C07-approve-scopes-element"] = () => {
  const t = FF1();
  return measured(t, counter(), withoutBy(consentCall(t, { ...(approver as unknown as Record<string, unknown>), approveScopes: [1] })));
};

RUNS["C07-approve-scopes-on-caller"] = () => {
  const t = F0();
  return measured(t, counter(), withoutBy(withdrawCall(t, { ...AUTHOR_MEMBERS(), approveScopes: 7 })));
};

// -- Round 2 (design 02 §2 and §4; review 01 HI-R01-03 and HI-R01-05) ----------------------------------------

RUNS["R2-input-ns-number"] = () => {
  const t = F0();
  const request = { destination: t.executionId, requestKey: "x", kind: "application.note", payload: bytes({ probe: "x" }) };
  return measured(t, counter(), () => ({ ans: resultText(t, t.env.kernel.submitInput(asCaller({ ...AUTHOR_MEMBERS(), namespace: 8 }), request), () => "accepted") }));
};

/** The module namespace object whose `namespace` export is in its temporal dead zone (`host-input-tdz.ts`). */
const TDZ_NAMESPACE: object = await import("./host-input-tdz.ts").then(
  () => assert.fail("host-input-tdz.ts stops during evaluation"),
  (error: { readonly held: object }) => error.held,
);

RUNS["R2-rule-tdz"] = () => {
  const t = F0();
  const count = counter();
  const change = t.env.facade.addPolicyRule(TDZ_NAMESPACE as Record<string, unknown>);
  return change.accepted ? "ans=accepted" : `ans=refused ${change.code} @${change.path} ver=${t.env.facade.inspectPolicy("tenant-a").version}; reads=${count.reads}`;
};

RUNS["R2-inspect-tdz"] = () => {
  const t = F0();
  let ans: string;
  try {
    ans = inspectCall(t, TDZ_NAMESPACE)().ans;
  } catch (error) {
    ans = thrown(error);
  }
  return `ans=${ans}; next=${probe(t.fx ?? probeHolder(t))}`;
};

/** A call measured without its `by` field, for rows that record none. */
const withoutBy = (call: () => { readonly ans: string; readonly by?: string }) => () => ({ ans: call().ans });

/** Every run, by row ID. */
export const HOST_INPUT_RUNS: Readonly<Record<string, () => string>> = Object.freeze(RUNS);

/** The prefixes of the rows: every row belongs to exactly one. */
export const HOST_INPUT_PREFIXES = ["HI3-", "C01-", "C02-", "C03-", "TK-", "OUT-", "ATTR-", "C07-", "R2-"] as const;
