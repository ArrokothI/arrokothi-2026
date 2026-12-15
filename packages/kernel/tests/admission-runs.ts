/**
 * K2.2b: the runs of the committed case manifest (`admission-cases.json`, DB01-CHK-03). The manifest was
 * committed before this file existed; each run builds its row's setup, performs its controls at the
 * stated point and returns the row's observation in the manifest's grammar. The runners
 * (`admission-*.test.ts`) record `(id, observation)` pairs and compare them with the manifest
 * (`admission-family.ts`); the ablation runner runs single rows in a copy of the Kernel.
 *
 * Fixtures F0 and F1 are the manifest's: the kit's Effect-mode coordinator, `O1 = claimDispatch()`, one
 * Execution in `tenant-a` whose accepted Outcome (position 3) proposed `p0` with account `acct-a`, and the
 * rule `allow-report` (F1 adds `needs-consent`). B, K, C, I and A are relative to an attempt.
 * Point H is a control's own host read. CS-NS exercises its namespace getter at depth one.
 *
 * The fakes only record what they were handed and do what the row tells them; none decides what the
 * Kernel should have done. This module imports nothing outside `packages/kernel`, `packages/sdk` and
 * `@arrokothi/operation-contract`, so it runs unchanged inside a copy of the Kernel.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { createOperationCatalog, type OperationCatalog } from "@arrokothi/operation-contract";
import type { AuthenticatedCaller, OutcomeAccepted, RefusalRecord, Result } from "../src/index.ts";
import { KernelState } from "../src/state.ts";
import { effectIdOf } from "../src/effect-dispatch.ts";
import { captureOutcome } from "../src/outcome.ts";
import * as EffectMode from "../src/effect-mode.ts";
import type {
  ActionReport,
  ActionRequest,
  Approver,
  ConsentAnswer,
  ConsentRecord,
  DispatchOwner,
  EffectAttemptAnswer,
  EffectKey,
  OperationCheckAnswer,
  OperationCheckRequest,
  PolicyChange,
  WithdrawAnswer,
  WithdrawalRecord,
} from "../src/effect-mode.ts";
import { counter, countingGetter, countingProxy, type Counter } from "./counting.ts";
import { accepted, caller, recordingDriver } from "./harness.ts";
import { ALLOW_REPORT, author, bytes, dispatchNext, effect, effectKernel, effectsOf, envelope, KIT_OPERATION, openExchange, rule, submit, type EffectKernel, type Open } from "./effects-kit.ts";

const TESTS = dirname(fileURLToPath(import.meta.url));

export interface ManifestRow {
  readonly criterion: string;
  readonly setup: string;
  readonly controls: string;
  readonly expect: string;
  readonly observation: string;
}

/** The committed manifest. */
export const MANIFEST: { readonly rows: Readonly<Record<string, ManifestRow>> } = JSON.parse(readFileSync(resolve(TESTS, "admission-cases.json"), "utf8"));

/** The manifest's approver: the author plus the approve power over `tenant-a`. */
export const approver: Approver = { ...author, approveScopes: ["tenant-a"] };

const NEEDS_CONSENT = rule("needs-consent", "attenuate", KIT_OPERATION, { consent: "required" });
const DENY_REPORT = rule("deny-report", "deny");
const NARROW_REPORT = rule("narrow-report", "attenuate", KIT_OPERATION, { accounts: ["acct-b"] });

const TERMINAL = new Set(["COMPLETED", "FAILED", "CANCELLED"]);

// -- Fixtures -----------------------------------------------------------------------------------------------------

/** What the port answers; `real` is the installed catalog's own answer. */
type Port = (request: OperationCheckRequest, real: (request: OperationCheckRequest) => OperationCheckAnswer) => unknown;

const CATALOG_PORT: Port = (request, real) => real(request);

export interface FixtureOptions {
  readonly fixture?: "F0" | "F1";
  /** Replaces the fixture's rules. */
  readonly rules?: readonly Record<string, unknown>[];
  /** The Outcome's proposals; default `[p0 with account acct-a]`. */
  readonly effects?: readonly Record<string, unknown>[];
  readonly port?: Port;
  readonly invoke?: (request: ActionRequest, report: ActionReport) => void;
  readonly catalog?: OperationCatalog;
  readonly claim?: boolean;
  /** Whether the fixture's Outcome is submitted; default `true`. */
  readonly outcome?: boolean;
}

export interface Fixture {
  readonly env: EffectKernel;
  readonly open: Open;
  /** The owner the kit claimed (epoch 1). */
  readonly O1: DispatchOwner;
  readonly executionId: string;
  /** The Outcome's envelope parts, the same proposal objects. */
  readonly parts: { readonly effects: readonly Record<string, unknown>[] };
  readonly outcome: OutcomeAccepted | null;
  /** One-shot hooks at points C and I. */
  readonly hooks: { check: (() => void) | null; invoke: (() => void) | null };
  port: Port;
  /** Port and adapter calls made by the setup. */
  base: { checked: number; invoked: number };
  firstConsent: ConsentRecord | null;
  firstWithdrawal: WithdrawalRecord | null;
}

const P0 = (): Record<string, unknown> => effect("p0", { account: "acct-a" });

export function fixture(options: FixtureOptions = {}): Fixture {
  const holder: { fx: Fixture | null } = { fx: null };
  const rules = options.rules ?? (options.fixture === "F1" ? [ALLOW_REPORT, NEEDS_CONSENT] : [ALLOW_REPORT]);
  const env = effectKernel({
    rules,
    claim: options.claim !== false,
    ...(options.catalog === undefined ? {} : { catalog: options.catalog }),
    check: (request, _spies, real) => {
      const fx = holder.fx as Fixture;
      const hook = fx.hooks.check;
      fx.hooks.check = null;
      if (hook !== null) hook();
      return fx.port(request, real);
    },
    invoke: (request, report) => {
      const fx = holder.fx as Fixture;
      const hook = fx.hooks.invoke;
      fx.hooks.invoke = null;
      if (hook !== null) hook();
      (options.invoke ?? ((_request: ActionRequest, kept: ActionReport) => kept.handedOff()))(request, report);
    },
  });
  const open = openExchange(env);
  const parts = { effects: options.effects ?? [P0()] };
  const outcome = options.outcome === false ? null : accepted(submit(env, open, parts));
  const fx: Fixture = {
    env,
    open,
    O1: env.owner as DispatchOwner,
    executionId: open.executionId,
    parts,
    outcome,
    hooks: { check: null, invoke: null },
    port: options.port ?? CATALOG_PORT,
    base: { checked: env.spies.checked.length, invoked: env.spies.invoked.length },
    firstConsent: null,
    firstWithdrawal: null,
  };
  holder.fx = fx;
  return fx;
}

/** A plain key of one of the fixture's proposals. */
export const keyOf = (fx: Fixture, proposalKey = "p0"): EffectKey => ({ executionId: fx.executionId, effectId: effectIdOf(fx.executionId, fx.open.activationId, proposalKey) });

/** Restarts the case's call counts after setup steps. */
const rebase = (fx: Fixture): void => {
  fx.base = { checked: fx.env.spies.checked.length, invoked: fx.env.spies.invoked.length };
};

// -- The grammar --------------------------------------------------------------------------------------------------

/** The manifest's contract labels: `kit` for revision 2, `kit3` for revision 3, otherwise the text. */
function label(fx: Fixture, contract: string): string {
  if (contract === fx.env.catalog.inspect(KIT_OPERATION, "2")?.contract) return "kit";
  if (contract === fx.env.catalog.inspect(KIT_OPERATION, "3")?.contract) return "kit3";
  return contract;
}

export function answerText(fx: Fixture, answer: EffectAttemptAnswer): string {
  if (answer.attempted) return `attempted:${answer.handoff}@${answer.receipt.position}`;
  switch (answer.reason) {
    case "already_attempted":
      return `already_attempted@${answer.receipt.position}`;
    case "denied":
      return `denied:${answer.policy}:${answer.rules.join(",")}`;
    case "consent_required":
      return `consent_required:${label(fx, answer.contract)}`;
    case "consent_denied":
      return `consent_denied@${answer.position}`;
    default:
      return answer.reason;
  }
}

const policyText = (change: PolicyChange): string => (change.accepted ? (change.changed ? `v${change.version}` : `same@v${change.version}`) : change.code);

/** A consent answer; a repeat names whether it returned the first record object for the pair. */
export function consentText(fx: Fixture, result: Result<ConsentAnswer, RefusalRecord>): string {
  if (!result.ok) return result.error.classification;
  const answer = result.value;
  if (!answer.accepted) return answer.reason;
  if (!answer.repeated) {
    fx.firstConsent ??= answer.consent;
    return `${answer.consent.decision}@${answer.consent.position}`;
  }
  return `${answer.consent === fx.firstConsent ? "repeat" : "repeat-copy"}:${answer.consent.decision}@${answer.consent.position}`;
}

/** A withdrawal answer; a repeat names whether it returned the first record object. */
export function withdrawText(fx: Fixture, result: Result<WithdrawAnswer, RefusalRecord>): string {
  if (!result.ok) return result.error.classification;
  const answer = result.value;
  if (answer.withdrawn) {
    if (!answer.repeated) {
      fx.firstWithdrawal ??= answer.withdrawal;
      return `wd@${answer.withdrawal.position}`;
    }
    return `${answer.withdrawal === fx.firstWithdrawal ? "wd-repeat" : "wd-repeat-copy"}@${answer.withdrawal.position}`;
  }
  if (answer.reason === "may_have_acted") return `may_have_acted@${answer.receipt.position}`;
  return answer.reason;
}

const positions = (values: readonly number[]): string => (values.length === 0 ? "-" : values.join(","));

/** rows; vref; rec; cons; wd; ver; chk; inv. */
function measure(fx: Fixture): string {
  const view = effectsOf(fx.env, fx.executionId);
  const first = view.attempts[0];
  const rec = first === undefined ? "-" : `v${first.policy.version}/${first.policy.allows.join(",")}/${first.policy.attenuations.join(",")}/${first.consent === null ? "-" : first.consent.position}`;
  return [
    `rows=${view.attempts.length}`,
    `vref=${view.refusals.length}`,
    `rec=${rec}`,
    `cons=${positions(view.consents.map((consent) => consent.position))}`,
    `wd=${positions(view.withdrawals.map((withdrawal) => withdrawal.position))}`,
    `ver=${fx.env.facade.inspectPolicy("tenant-a").version}`,
    `chk=${fx.env.spies.checked.length - fx.base.checked}`,
    `inv=${fx.env.spies.invoked.length - fx.base.invoked}`,
  ].join("; ");
}

// -- HOST-INPUT-01: the refusal-row grammar (host-input-cases.json) -----------------------------------------------

/** A Result refusal: `refused:<classification>@<position>/<E | Eb | Ea | -, the Execution ID>[<reason>]`. */
export function refusalText(refusal: RefusalRecord, labels: Readonly<Record<string, string>> = {}): string {
  const id = refusal.executionId === null ? "-" : (labels[refusal.executionId] ?? refusal.executionId);
  return `refused:${refusal.classification}@${refusal.position}/${id}[${refusal.reason}]`;
}

/** What `state=` compares: the Execution's counters, the policy version, the epoch and the pending lists. */
export interface Counters {
  readonly version: number;
  readonly acceptance: number;
  readonly refusal: number;
  readonly policy: number;
  readonly epoch: number;
  readonly pending: string;
}

export function countersOf(env: EffectKernel, state: KernelState, executionId: string): Counters {
  const reader = state.find(executionId);
  assert.ok(reader, "the measured Execution exists");
  return {
    version: reader.version,
    acceptance: reader.nextAcceptancePosition,
    refusal: reader.nextRefusalPosition,
    policy: env.facade.inspectPolicy("tenant-a").version,
    epoch: state.dispatch.epoch,
    pending: JSON.stringify({ effects: env.facade.pendingEffects(), timers: env.kernel.pendingTimers() }),
  };
}

/**
 * `same`, `refused+1` (one refusal recorded: the next refusal position and the Execution's version each
 * advanced by one, and nothing else changed) or `changed`.
 */
export function stateText(before: Counters, after: Counters): string {
  const rest = (counters: Counters) => JSON.stringify({ ...counters, refusal: 0, version: 0 });
  if (rest(before) !== rest(after)) return "changed";
  if (after.refusal === before.refusal && after.version === before.version) return "same";
  return after.refusal === before.refusal + 1 && after.version === before.version + 1 ? "refused+1" : "changed";
}

const terminal = (fx: Fixture): boolean => TERMINAL.has(accepted(fx.env.kernel.inspect(author, fx.executionId)).state);

/** The acceptance position of a probe input submitted now. */
export const probe = (fx: Fixture, requestKey = "probe"): number =>
  accepted(fx.env.kernel.submitInput(author, { destination: fx.executionId, requestKey, kind: "application.note", payload: bytes({ probe: requestKey }) })).acceptancePosition;

export const next = (fx: Fixture): string => (terminal(fx) ? "ended" : `${probe(fx)}`);

/** Measures, then `again` (one more `attemptEffect(O1, p0)`), then the probe. */
function finish(fx: Fixture, ans: string, ctl: readonly string[]): string {
  const measured = measure(fx);
  const again = answerText(fx, fx.env.facade.attemptEffect(fx.O1, keyOf(fx)));
  return `ans=${ans}; ctl=${ctl.length === 0 ? "-" : ctl.join("|")}; ${measured}; again=${again}; next=${next(fx)}`;
}

export const attemptText = (fx: Fixture, proposalKey = "p0", owner: unknown = fx.O1): string => answerText(fx, fx.env.facade.attemptEffect(owner as DispatchOwner, keyOf(fx, proposalKey)));

// -- Controls -----------------------------------------------------------------------------------------------------

type Control = (fx: Fixture) => string;

export const kit = (fx: Fixture): string => fx.env.catalog.inspect(KIT_OPERATION, "2")?.contract as string;

const decide = (fx: Fixture, who: Approver, decision: unknown, proposalKey = "p0", contract: unknown = kit(fx)): string =>
  consentText(fx, fx.env.facade.decideConsent(who, { ...keyOf(fx, proposalKey), contract, decision }));

const withdraw = (fx: Fixture, who: AuthenticatedCaller = author, key: unknown = keyOf(fx)): string => withdrawText(fx, fx.env.facade.withdrawEffect(who, key));

export function cancel(fx: Fixture): string {
  const result = fx.env.kernel.cancelExecution(author, fx.executionId);
  if (!result.ok) return result.error.classification;
  return result.value.cancellation === null ? `unchanged:${result.value.state}` : `cancelled@${result.value.cancellation.position}`;
}

const CONTROL: Readonly<Record<string, Control>> = {
  REVOKE: (fx) => policyText(fx.env.facade.removePolicyRule("tenant-a", "allow-report")),
  REGRANT: (fx) => policyText(fx.env.facade.addPolicyRule(rule("allow-report", "allow"))),
  DENY: (fx) => policyText(fx.env.facade.addPolicyRule(DENY_REPORT)),
  NARROW: (fx) => policyText(fx.env.facade.addPolicyRule(NARROW_REPORT)),
  WITHDRAW: (fx) => withdraw(fx),
  CORRECT: (fx) => `input@${probe(fx, "correction")}`,
  APPROVE: (fx) => decide(fx, approver, "approve"),
  "CONSENT-DENY": (fx) => decide(fx, approver, "deny"),
  CANCEL: cancel,
  CLAIM: (fx) => `epoch${fx.env.facade.claimDispatch().epoch}`,
};

const nested = (proposalKey: string): Control => (fx) => attemptText(fx, proposalKey);

// -- The ordering matrix (RV, DE-CLAIM) ---------------------------------------------------------------------------

type Point = "B" | "K" | "K-EFFECT" | "K-PROXY-DESC" | "K-PROXY-GET" | "C" | "I" | "A";

/** A key whose read runs `run` at the given K variant. */
function keyAt(fx: Fixture, point: Point, run: () => void): EffectKey {
  const { executionId, effectId } = keyOf(fx);
  switch (point) {
    case "K":
      return {
        get executionId(): string {
          run();
          return executionId;
        },
        effectId,
      };
    case "K-EFFECT":
      return {
        executionId,
        get effectId(): string {
          run();
          return effectId;
        },
      };
    case "K-PROXY-DESC":
      return new Proxy(
        { executionId, effectId },
        {
          getOwnPropertyDescriptor(target, property) {
            if (property === "executionId") run();
            return Reflect.getOwnPropertyDescriptor(target, property);
          },
        },
      );
    case "K-PROXY-GET":
      return new Proxy(
        { executionId, effectId },
        {
          get(target, property, receiver) {
            if (property === "effectId") run();
            return Reflect.get(target, property, receiver);
          },
        },
      );
    default:
      return assert.fail(`not a key point: ${point}`);
  }
}

/** One matrix cell: the controls run once, in order, at `point` of `attemptEffect(O1, proposalKey)`. */
function matrix(point: Point, controls: readonly Control[], options: FixtureOptions = {}, proposalKey = "p0"): string {
  const fx = fixture(options);
  const ctl: string[] = [];
  let fired = false;
  const run = (): void => {
    if (fired) return;
    fired = true;
    for (const control of controls) ctl.push(control(fx));
  };
  let key = keyOf(fx, proposalKey);
  if (point === "B") run();
  else if (point.startsWith("K")) key = keyAt(fx, point, run);
  else if (point === "C") fx.hooks.check = run;
  else if (point === "I") fx.hooks.invoke = run;
  const ans = answerText(fx, fx.env.facade.attemptEffect(fx.O1, key));
  if (point === "A") run();
  return finish(fx, ans, fired ? ctl : ["not-run"]);
}

/** An `invalid_input` answer under the catalog's contract. */
const INVALID: Port = (request, real) => ({ verdict: "invalid_input", contract: (real(request) as { contract: string }).contract, issues: ["/reportRef"] });

/** `null` once, then the catalog's answer. */
const nullOnce = (): Port => {
  let first = true;
  return (request, real) => {
    if (!first) return real(request);
    first = false;
    return null;
  };
};

const RUNS: Record<string, () => string> = {};

const POINTS: readonly Point[] = ["B", "K", "C", "I", "A"];
for (const name of ["REVOKE", "DENY", "NARROW", "WITHDRAW", "CORRECT", "APPROVE", "CONSENT-DENY", "CANCEL"]) {
  const options: FixtureOptions = { fixture: name === "APPROVE" || name === "CONSENT-DENY" ? "F1" : "F0" };
  for (const point of POINTS) RUNS[`RV-${name}-${point}`] = () => matrix(point, [CONTROL[name] as Control], options);
}
for (const point of POINTS) RUNS[`DE-CLAIM-${point}`] = () => matrix(point, [CONTROL["CLAIM"] as Control]);
for (const point of ["K-EFFECT", "K-PROXY-DESC", "K-PROXY-GET"] as const) {
  RUNS[`RV-REVOKE-${point}`] = () => matrix(point, [CONTROL["REVOKE"] as Control]);
  RUNS[`DE-CLAIM-${point}`] = () => matrix(point, [CONTROL["CLAIM"] as Control]);
}
for (const [name, control] of [["RV-REVOKE", "REVOKE"], ["RV-WITHDRAW", "WITHDRAW"], ["DE-CLAIM", "CLAIM"]] as const) {
  RUNS[`${name}-C-REFUSAL`] = () => matrix("C", [CONTROL[control] as Control], { port: INVALID });
  RUNS[`${name}-C-UNUSABLE`] = () => matrix("C", [CONTROL[control] as Control], { port: nullOnce() });
}
RUNS["RV-NEST-SAME-C"] = () => matrix("C", [nested("p0")]);
RUNS["RV-NEST-OTHER-C"] = () => matrix("C", [nested("p1")], { effects: [P0(), effect("p1", { account: "acct-a" })] });
RUNS["RV-NEST-SAME-I"] = () => matrix("I", [nested("p0")]);

// R01-04: retain the live reader used by this fixture only. Restore the prototype
// before the measured schedule, even when setup fails (see state-plans.test.ts).
export function trackedFixture(options: FixtureOptions) {
  const apply = KernelState.prototype.apply;
  let state: KernelState | undefined;
  KernelState.prototype.apply = function (plan) {
    state = this;
    apply.call(this, plan);
  };
  try {
    const fx = fixture(options);
    assert.ok(state);
    const reader = state.find(fx.executionId);
    assert.ok(reader);
    return { fx, state, reader };
  } finally {
    KernelState.prototype.apply = apply;
  }
}

function checkRetainedControls(fx: Fixture): void {
  const view = effectsOf(fx.env, fx.executionId);
  assert.equal(view.consents.length, Number(fx.firstConsent !== null));
  assert.equal(view.withdrawals.length, Number(fx.firstWithdrawal !== null));
  if (fx.firstConsent) {
    assert.equal(view.consents[0], fx.firstConsent);
    assert.equal(fx.firstConsent.effectId, keyOf(fx).effectId);
    assert.equal(fx.firstConsent.contract, kit(fx));
    assert.equal(fx.firstConsent.approver, approver.namespace);
  }
  if (fx.firstWithdrawal) {
    assert.equal(view.withdrawals[0], fx.firstWithdrawal);
    assert.equal(fx.firstWithdrawal.effectId, keyOf(fx).effectId);
    assert.equal(fx.firstWithdrawal.withdrawer, author.namespace);
  }
}

type Admission = Extract<EffectAttemptAnswer, { attempted: true }>;

function lateWithdrawal(fx: Fixture, original: Admission): string {
  const answer = accepted(fx.env.facade.withdrawEffect(author, keyOf(fx)));
  assert.ok(!answer.withdrawn && answer.reason === "may_have_acted");
  const row = effectsOf(fx.env, fx.executionId).attempts[0];
  assert.ok(row);
  for (const fact of [answer, row]) {
    assert.equal(fact.attemptId, original.attemptId);
    assert.equal(fact.receipt, original.receipt);
  }
  return `may_have_acted@${answer.receipt.position}`;
}

function pair(first: string, second: string): string {
  const { fx, state, reader } = trackedFixture(F1);
  const { facade, spies } = fx.env;
  const ctl: string[] = [];
  const trace: string[] = [];
  let version = reader.version;
  function snapshot(): void {
    const policy = facade.inspectPolicy("tenant-a");
    const allowed = policy.rules.length === 2;
    const allow = { ...ALLOW_REPORT, accounts: null, revisions: null, consent: null };
    const required = { ...NEEDS_CONSENT, accounts: null, revisions: null };
    assert.deepEqual(policy.rules, allowed ? [allow, required] : [required]);
    checkRetainedControls(fx);
    trace.push(`${reader.version - version}/${reader.nextAcceptancePosition}/${policy.version}${allowed ? "+" : "-"}/${state.dispatch.epoch}`);
    version = reader.version;
  }
  fx.hooks.check = () => {
    for (const name of [first, second]) {
      ctl.push(CONTROL[name]!(fx));
      snapshot();
      assert.equal(effectsOf(fx.env, fx.executionId).attempts.length, 0);
    }
  };
  const pending: ReturnType<typeof effectsOf>["attempts"][number][] = [];
  fx.hooks.invoke = () => {
    snapshot();
    pending.push(...effectsOf(fx.env, fx.executionId).attempts);
  };
  const key = keyOf(fx);
  const answer = facade.attemptEffect(fx.O1, key);
  snapshot();
  const measured = measure(fx);
  const before = effectsOf(fx.env, fx.executionId);
  const again = facade.attemptEffect(fx.O1, key);
  let late = "-";
  if (answer.attempted) {
    assert.ok(!again.attempted && again.reason === "already_attempted");
    assert.equal(pending.length, 1);
    assert.equal(pending[0]?.handoff, "pending");
    assert.deepEqual(before.attempts, [{ ...pending[0], handoff: "handed_off" }]);
    assert.deepEqual(answer.receipt, { boundary: "effect_admission", token: `adm:${fx.executionId}:5`, position: 5 });
    assert.ok(Object.isFrozen(answer.receipt));
    assert.equal(spies.invoked[0]?.attemptId, answer.attemptId);
    for (const fact of [pending[0], before.attempts[0], again]) {
      assert.equal(fact?.attemptId, answer.attemptId);
      assert.equal(fact?.receipt, answer.receipt);
    }
    lateWithdrawal(fx, answer);
    late = "same";
  }
  snapshot();
  assert.deepEqual(effectsOf(fx.env, fx.executionId), before);
  return `ans=${answerText(fx, answer)}; ctl=${ctl.join("|")}; ${measured}; again=${answerText(fx, again)}; next=${next(fx)}; trace=${trace.join("|")}; late=${late}; calls=${spies.checked.length}/${spies.invoked.length}`;
}

// The 25 ordered pairs, both controls inside p0's check under F1. The manifest declares the excluded pairs.
const PAIR = ["REVOKE", "REGRANT", "WITHDRAW", "APPROVE", "CLAIM"];
for (const first of PAIR) {
  for (const second of PAIR) RUNS[`RV-PAIR.${first}.${second}`] = () => pair(first, second);
}

// -- Dispatch epochs (DE) -----------------------------------------------------------------------------------------

RUNS["DE-STALE-REUSE"] = () => {
  const fx = fixture({ effects: [P0(), effect("p1", { account: "acct-a" })] });
  const O2 = fx.env.facade.claimDispatch();
  const old = [attemptText(fx, "p0"), attemptText(fx, "p1")];
  const fresh = attemptText(fx, "p0", O2);
  return `old=${old.join("|")}; new=${fresh}; chk=${fx.env.spies.checked.length - fx.base.checked}; inv=${fx.env.spies.invoked.length - fx.base.invoked}`;
};

RUNS["DE-NONE"] = () => {
  const fx = fixture({ claim: false });
  const answers = [Object.freeze({ epoch: 1 }), undefined, null].map((forged) => attemptText(fx, "p0", forged));
  return `answers=${answers.join("|")}; chk=${fx.env.spies.checked.length - fx.base.checked}; inv=${fx.env.spies.invoked.length - fx.base.invoked}; pending=${fx.env.facade.pendingEffects().length}`;
};

RUNS["DE-NEW-OWNER"] = () => {
  const fx = fixture();
  const first = fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
  const O2 = fx.env.facade.claimDispatch();
  const second = fx.env.facade.attemptEffect(O2, keyOf(fx));
  const sameAttempt = first.attempted && !second.attempted && second.reason === "already_attempted" && second.attemptId === first.attemptId;
  const sameReceipt = first.attempted && !second.attempted && second.reason === "already_attempted" && second.receipt === first.receipt;
  return `first=${answerText(fx, first)}; claim=epoch${O2.epoch}; second=${answerText(fx, second)}; same-attempt=${sameAttempt ? "yes" : "no"}; same-receipt=${sameReceipt ? "yes" : "no"}; inv=${fx.env.spies.invoked.length - fx.base.invoked}`;
};

RUNS["DE-EPOCH"] = () => {
  const env = effectKernel({ rules: [], claim: false });
  const owners = [env.facade.claimDispatch(), env.facade.claimDispatch(), env.facade.claimDispatch()];
  return `epochs=${owners.map((owner) => owner.epoch).join(",")}; distinct=${new Set(owners).size === 3 ? "yes" : "no"}; frozen=${owners.every((owner) => Object.isFrozen(owner)) ? "yes" : "no"}`;
};

RUNS["DE-PENDING"] = () => {
  const fx = fixture();
  fx.env.facade.claimDispatch();
  const ans = attemptText(fx);
  return `ans=${ans}; pending=${fx.env.facade.pendingEffects().length}; rows=${effectsOf(fx.env, fx.executionId).attempts.length}`;
};

// -- Policy (PG) --------------------------------------------------------------------------------------------------

const encoder = new TextEncoder();

/** The PG catalog: `publish_report` 2 and 3 and `archive_report` 2, each any JSON object. */
function pgCatalog(): OperationCatalog {
  const catalog = createOperationCatalog();
  for (const [operation, revision] of [["publish_report", "2"], ["publish_report", "3"], ["archive_report", "2"]] as const) {
    const declared = catalog.declare(operation, revision, encoder.encode('{"type":"object"}'));
    if (!declared.ok) assert.fail(`${operation}/${revision}: ${declared.issues[0]}`);
  }
  return catalog;
}

const allow = (ruleId: string, accounts?: readonly string[]) => rule(ruleId, "allow", KIT_OPERATION, accounts === undefined ? {} : { accounts: [...accounts] });
const attenuate = (ruleId: string, extra: Record<string, unknown>) => rule(ruleId, "attenuate", KIT_OPERATION, extra);

const A1 = allow("A1", ["a"]);
const A2 = allow("A2", ["b", "c"]);
const T1 = attenuate("T1", { accounts: ["a", "b", "c", "d"] });
const T2 = attenuate("T2", { accounts: ["a", "b"], revisions: ["2"] });
const D1 = rule("D1", "deny", KIT_OPERATION, { accounts: ["b"] });
const X1: Record<string, unknown> = { ...allow("X1"), contract: "arrokothi.policy/other/1" };

interface PgRequest {
  readonly account?: string;
  readonly revision?: string;
  readonly operation?: string;
}

const pgProposal = (proposalKey: string, request: PgRequest): Record<string, unknown> =>
  effect(proposalKey, { operation: request.operation ?? KIT_OPERATION, operationRevision: request.revision ?? "2", ...(request.account === undefined ? {} : { account: request.account }) });

/** A PG answer: the admitted row's policy, or the refusal. */
function pgAnswer(fx: Fixture, answer: EffectAttemptAnswer): string {
  if (answer.attempted) {
    const row = effectsOf(fx.env, fx.executionId).attempts.find((attempt) => attempt.attemptId === answer.attemptId);
    if (row === undefined) return "admitted without a row";
    return `admitted allows=${row.policy.allows.join(",")} att=${row.policy.attenuations.join(",") || "-"} ver=${row.policy.version}${row.consent === null ? "" : " consent=yes"}`;
  }
  if (answer.reason === "denied") return `denied ${answer.policy} ${answer.rules.join(",") || "-"}`;
  if (answer.reason === "consent_required") return `consent_required ${label(fx, answer.contract)}`;
  return answer.reason;
}

const pgFixture = (rules: readonly Record<string, unknown>[], requests: Readonly<Record<string, PgRequest>>): Fixture =>
  fixture({ rules, catalog: pgCatalog(), effects: Object.entries(requests).map(([proposalKey, request]) => pgProposal(proposalKey, request)) });

const pg = (rules: readonly Record<string, unknown>[], request: PgRequest) => (): string => {
  const fx = pgFixture(rules, { r: request });
  return pgAnswer(fx, fx.env.facade.attemptEffect(fx.O1, keyOf(fx, "r")));
};

const QUERIES: readonly PgRequest[] = [
  { account: "a" },
  { account: "b" },
  { account: "c" },
  { account: "d" },
  { account: "a", revision: "3" },
  {},
  { account: "a", operation: "archive_report" },
];

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]];
  const out: T[][] = [];
  items.forEach((item, index) => {
    for (const rest of permutations([...items.slice(0, index), ...items.slice(index + 1)])) out.push([item, ...rest]);
  });
  return out;
}

let permutationMemo: { readonly setup: string; readonly answers: readonly string[] } | null = null;

/**
 * Every insertion order of the six rules on a fresh coordinator. Each executed order is recorded as a
 * string and counted only when it is a permutation of the six rule IDs, so the count is of distinct
 * valid orders: 720 is the whole set, whatever the generator did.
 */
function permutationRuns(): { readonly setup: string; readonly answers: readonly string[] } {
  if (permutationMemo !== null) return permutationMemo;
  const six = [A1, A2, T1, T2, D1, X1];
  const ids = six.map((held) => held["ruleId"] as string).sort().join(",");
  const orders = new Set<string>();
  const x1 = new Set<string>();
  const versions = new Set<number>();
  const answers = QUERIES.map(() => new Set<string>());
  for (const order of permutations(six)) {
    const names = order.map((held) => held["ruleId"] as string);
    if ([...names].sort().join(",") === ids) orders.add(names.join(","));
    const fx = pgFixture([], Object.fromEntries(QUERIES.map((query, index) => [`q${index + 1}`, query])));
    for (const added of order) {
      const change = fx.env.facade.addPolicyRule(added);
      if (added === X1) x1.add(change.accepted ? "accepted" : change.code);
    }
    versions.add(fx.env.facade.inspectPolicy("tenant-a").version);
    QUERIES.forEach((_query, index) => (answers[index] as Set<string>).add(pgAnswer(fx, fx.env.facade.attemptEffect(fx.O1, keyOf(fx, `q${index + 1}`)))));
  }
  permutationMemo = {
    setup: `x1=${[...x1].join("|")}; ver=${[...versions].join("|")}; orders=${orders.size}`,
    answers: answers.map((seen) => `${[...seen].join(" | ")}; orders=${orders.size}`),
  };
  return permutationMemo;
}

RUNS["PG-PERM.setup"] = () => permutationRuns().setup;
QUERIES.forEach((_query, index) => {
  RUNS[`PG-PERM.q${index + 1}`] = () => permutationRuns().answers[index] as string;
});

const A0 = allow("A0");
RUNS["PG-ALLOW-OVERLAP"] = pg([allow("A3", ["a"]), allow("A4", ["a", "b"])], { account: "a" });
for (const account of ["a", "c", "b"]) RUNS[`PG-ALLOW-DISJOINT.${account}`] = pg([allow("A5", ["a"]), allow("A6", ["c"])], { account });
for (const account of ["a", "c", "b", "d"]) RUNS[`PG-ATT-INCOMP.${account}`] = pg([A0, attenuate("T3", { accounts: ["a", "b"] }), attenuate("T4", { accounts: ["b", "c"] })], { account });
const COMBINED = [A0, attenuate("T5", { accounts: ["a"], consent: "required" }), attenuate("T6", { revisions: ["2"] })];
RUNS["PG-CONSENT-COMBINED.a2"] = pg(COMBINED, { account: "a" });
RUNS["PG-CONSENT-COMBINED.a2-approved"] = () => {
  const fx = pgFixture(COMBINED, { r: { account: "a" } });
  fx.env.facade.attemptEffect(fx.O1, keyOf(fx, "r"));
  decide(fx, approver, "approve", "r");
  return pgAnswer(fx, fx.env.facade.attemptEffect(fx.O1, keyOf(fx, "r")));
};
RUNS["PG-CONSENT-COMBINED.a3"] = pg(COMBINED, { account: "a", revision: "3" });
RUNS["PG-CONSENT-COMBINED.b2"] = pg(COMBINED, { account: "b" });
RUNS["PG-UNCONSTRAINED.none"] = pg([allow("A7")], {});
RUNS["PG-UNCONSTRAINED.constrained"] = pg([allow("A8", ["a"])], {});
RUNS["PG-NONE"] = pg([], { account: "a" });

/** A refused change, or the change's version text. */
export const changeText = (env: EffectKernel, change: PolicyChange): string =>
  change.accepted ? policyText(change) : `refused ${change.code} @${change.path} ver=${env.facade.inspectPolicy("tenant-a").version}`;

export const ledger = (rules: readonly Record<string, unknown>[] = []): EffectKernel => effectKernel({ rules });

RUNS["PG-CONTRACT"] = () => {
  const env = ledger();
  return changeText(env, env.facade.addPolicyRule({ ...allow("X1"), contract: "arrokothi.policy/other/1" }));
};
RUNS["PG-REPEAT"] = () => {
  const env = ledger();
  return `first=${changeText(env, env.facade.addPolicyRule(A1))}; second=${changeText(env, env.facade.addPolicyRule(A1))}`;
};
RUNS["PG-REPEAT-REORDERED"] = () => {
  const env = ledger();
  return `first=${changeText(env, env.facade.addPolicyRule(allow("A2", ["b", "c"])))}; second=${changeText(env, env.facade.addPolicyRule(allow("A2", ["c", "b"])))}`;
};
RUNS["PG-CONFLICT"] = () => {
  const env = ledger([A1]);
  return changeText(env, env.facade.addPolicyRule(allow("A1", ["z"])));
};
RUNS["PG-REMOVE"] = () => {
  const env = ledger([A1]);
  const removed = changeText(env, env.facade.removePolicyRule("tenant-a", "A1"));
  return `removed=${removed}; rules=${env.facade.inspectPolicy("tenant-a").rules.map((held) => held.ruleId).join(",") || "-"}`;
};
RUNS["PG-REMOVE-UNKNOWN"] = () => {
  const env = ledger();
  return changeText(env, env.facade.removePolicyRule("tenant-a", "nope"));
};
RUNS["PG-SCOPE"] = () => {
  const fx = pgFixture([A1], { r: { account: "a" } });
  const inB = (ruleId: string) => rule(ruleId, "allow", KIT_OPERATION, { scope: "tenant-b" });
  for (const change of [fx.env.facade.addPolicyRule(inB("B1")), fx.env.facade.addPolicyRule(inB("B2")), fx.env.facade.removePolicyRule("tenant-b", "B1")]) {
    if (!change.accepted) assert.fail(`a tenant-b change was refused: ${change.code}`);
  }
  const answer = pgAnswer(fx, fx.env.facade.attemptEffect(fx.O1, keyOf(fx, "r")));
  return `tenant-a=v${fx.env.facade.inspectPolicy("tenant-a").version}; tenant-b=v${fx.env.facade.inspectPolicy("tenant-b").version}; answer-a=${answer}`;
};
RUNS["PG-INSPECT"] = () => {
  const env = ledger();
  const accounts = ["b", "c"];
  const change = env.facade.addPolicyRule({ ...allow("A2"), accounts });
  if (!change.accepted) assert.fail(`A2 was refused: ${change.code}`);
  accounts.push("z");
  accounts[0] = "q";
  const view = env.facade.inspectPolicy("tenant-a");
  const held = view.rules[0];
  const frozen = held !== undefined && Object.isFrozen(view) && Object.isFrozen(view.rules) && Object.isFrozen(held) && held.accounts !== null && Object.isFrozen(held.accounts);
  return `ver=${view.version}; rules=${view.rules.map((entry) => entry.ruleId).join(",")}; accounts=${held?.accounts?.join(",") ?? "-"}; frozen=${frozen ? "yes" : "no"}`;
};

export const SHAPE_BASE = (): Record<string, unknown> => allow("S1");
const without = (member: string): Record<string, unknown> => {
  const copy = SHAPE_BASE();
  delete copy[member];
  return copy;
};
const SHAPES: Readonly<Record<string, () => unknown>> = {
  null: () => null,
  array: () => [SHAPE_BASE()],
  proxy: () => new Proxy(SHAPE_BASE(), {}),
  accessor: () => {
    const { ruleId: _ruleId, ...rest } = SHAPE_BASE();
    return {
      get ruleId(): string {
        return "S1";
      },
      ...rest,
    };
  },
  "unknown-member": () => ({ ...SHAPE_BASE(), priority: 1 }),
  "missing-ruleId": () => without("ruleId"),
  "ruleId-number": () => ({ ...SHAPE_BASE(), ruleId: 7 }),
  "ruleId-surrogate": () => ({ ...SHAPE_BASE(), ruleId: "\ud800" }),
  "missing-contract": () => without("contract"),
  "missing-scope": () => without("scope"),
  "missing-kind": () => without("kind"),
  "kind-other": () => ({ ...SHAPE_BASE(), kind: "grant" }),
  "missing-operation": () => without("operation"),
  "accounts-empty": () => ({ ...SHAPE_BASE(), accounts: [] }),
  "accounts-duplicate": () => ({ ...SHAPE_BASE(), accounts: ["a", "a"] }),
  "accounts-text": () => ({ ...SHAPE_BASE(), accounts: "a" }),
  "accounts-number": () => ({ ...SHAPE_BASE(), accounts: [1] }),
  "accounts-proxy": () => ({ ...SHAPE_BASE(), accounts: new Proxy(["a"], {}) }),
  "revisions-on-allow": () => ({ ...SHAPE_BASE(), revisions: ["2"] }),
  "consent-on-deny": () => rule("S1", "deny", KIT_OPERATION, { consent: "required" }),
  "consent-other": () => attenuate("S1", { consent: "optional" }),
  "attenuate-bare": () => rule("S1", "attenuate"),
};
// HOST-INPUT-01 (design 01 §8.11): shapes the facade's snapshot refuses, and plain mixed failures that
// keep today's order. A row that names `reads` counts the getters and traps the call ran.
const COUNTED_SHAPES: Readonly<Record<string, (count: Counter) => unknown>> = {
  "accounts-inherited": () => Object.assign(Object.create({ accounts: ["acct-b"] }) as object, SHAPE_BASE()),
  "consent-inherited-getter": (count) => {
    class Attenuation {
      readonly ruleId: string;
      readonly contract: unknown;
      readonly scope: unknown;
      readonly kind: unknown;
      readonly operation: unknown;
      readonly accounts: readonly string[];
      constructor() {
        const members = attenuate("S1", {});
        this.ruleId = "S1";
        this.contract = members.contract;
        this.scope = members.scope;
        this.kind = members.kind;
        this.operation = members.operation;
        this.accounts = ["a"];
      }
    }
    countingGetter(Attenuation.prototype, "consent", "required", count);
    return new Attenuation();
  },
  "proxy-prototype": (count) => Object.setPrototypeOf(SHAPE_BASE(), countingProxy({}, count)) as object,
  "extra-key-invalid-kind": () => ({ ...SHAPE_BASE(), kind: "grant", priority: 1 }),
  // eslint-disable-next-line no-sparse-arrays
  "accounts-hole": () => ({ ...SHAPE_BASE(), accounts: [, "a"] }),
  "accounts-accessor-element": (count) => ({ ...SHAPE_BASE(), accounts: countingGetter([] as string[], 0, "a", count) }),
  "revisions-proxy": (count) => attenuate("S1", { revisions: countingProxy(["2"], count) }),
  "kind-before-accounts-proxy": (count) => ({ ...SHAPE_BASE(), kind: "grant", accounts: countingProxy(["a"], count) }),
};
const COUNTS_READS = new Set(["consent-inherited-getter", "proxy-prototype", "accounts-accessor-element", "revisions-proxy", "kind-before-accounts-proxy"]);
for (const [name, make] of Object.entries(COUNTED_SHAPES)) {
  RUNS[`PG-SHAPE.${name}`] = () => {
    const env = ledger();
    const count = counter();
    const text = changeText(env, env.facade.addPolicyRule(make(count)));
    return COUNTS_READS.has(name) ? `${text} reads=${count.reads}` : text;
  };
}
for (const [name, make] of Object.entries(SHAPES)) {
  RUNS[`PG-SHAPE.${name}`] = () => {
    const env = ledger();
    return changeText(env, env.facade.addPolicyRule(make()));
  };
}

// -- Consent (CS) and withdrawal (WD) -----------------------------------------------------------------------------

/** A case of ordered steps: `steps` returns the answer text and pushes each control answer onto `ctl`. */
function sequence(options: FixtureOptions, steps: (fx: Fixture, ctl: string[]) => string): string {
  const fx = fixture(options);
  const ctl: string[] = [];
  const ans = steps(fx, ctl);
  return finish(fx, ans, ctl);
}

export const F1: FixtureOptions = { fixture: "F1" };
const twoEffects = (p0: Record<string, unknown>, p1: Record<string, unknown>): FixtureOptions => ({ fixture: "F1", effects: [effect("p0", p0), effect("p1", p1)] });

/** Approve p0, then attempt p0 and p1. */
const oneYesTwoEffects = (options: FixtureOptions) => () =>
  sequence(options, (fx, ctl) => {
    ctl.push(decide(fx, approver, "approve"));
    return `${attemptText(fx, "p0")}|${attemptText(fx, "p1")}`;
  });

const kitWith3 = (): OperationCatalog => {
  const catalog = createOperationCatalog();
  for (const revision of ["2", "3"]) {
    const declared = catalog.declare(KIT_OPERATION, revision, encoder.encode('{"type":"object"}'));
    if (!declared.ok) assert.fail(`revision ${revision}: ${declared.issues[0]}`);
  }
  return catalog;
};

RUNS["CS-REQUIRED"] = () => sequence(F1, (fx) => attemptText(fx));
RUNS["CS-APPROVE"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "approve"));
    return attemptText(fx);
  });
RUNS["CS-DENY"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "deny"));
    return attemptText(fx);
  });
RUNS["CS-EQUAL"] = oneYesTwoEffects(twoEffects({ account: "acct-a", input: bytes({ reportRef: "same" }) }, { account: "acct-a", input: bytes({ reportRef: "same" }) }));
RUNS["CS-ARGS"] = oneYesTwoEffects(twoEffects({ account: "acct-a" }, { account: "acct-a", input: bytes({ reportRef: "other" }) }));
RUNS["CS-REV"] = oneYesTwoEffects({ ...twoEffects({ account: "acct-a" }, { account: "acct-a", operationRevision: "3" }), catalog: kitWith3() });
RUNS["CS-ACCOUNT"] = oneYesTwoEffects(twoEffects({ account: "acct-a" }, { account: "acct-b" }));
RUNS["CS-RESVER"] = oneYesTwoEffects(twoEffects({ account: "acct-a", resourceVersion: "rv-1" }, { account: "acct-a", resourceVersion: "rv-2" }));
RUNS["CS-CONTRACT"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "approve"));
    fx.port = () => ({ verdict: "valid", contract: "sha256-other" });
    return attemptText(fx);
  });
RUNS["CS-DUP"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "approve"), decide(fx, approver, "approve"));
    return attemptText(fx);
  });
RUNS["CS-DUP-CONTRARY"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "approve"), decide(fx, approver, "deny"));
    return attemptText(fx);
  });
RUNS["CS-DUP-CONTRARY-DENY"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "deny"), decide(fx, approver, "approve"));
    return attemptText(fx);
  });
RUNS["CS-ORDER-AW"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "approve"), withdraw(fx));
    return attemptText(fx);
  });
RUNS["CS-ORDER-WA"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(withdraw(fx), decide(fx, approver, "approve"));
    return attemptText(fx);
  });
RUNS["CS-DUP-AFTER-WITHDRAW"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "approve"), withdraw(fx), decide(fx, approver, "approve"));
    return attemptText(fx);
  });
RUNS["CS-POWER-NONE"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, author, "approve"));
    return attemptText(fx);
  });
RUNS["CS-POWER-CANCEL-ONLY"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, { ...caller("app-c"), cancelScopes: ["tenant-a"] }, "approve"));
    return attemptText(fx);
  });

/** A hidden caller's refusal and a missing Execution's, compared whole. */
function hidden(act: (fx: Fixture, who: Approver, key: EffectKey) => Result<unknown, RefusalRecord>): string {
  const fx = fixture({ fixture: "F1" });
  const outsider: Approver = { ...caller("app-x", "tenant-x"), cancelScopes: ["tenant-x"], approveScopes: ["tenant-x"] };
  const seen = act(fx, outsider, keyOf(fx));
  const missing = act(fx, approver, { executionId: "execution-missing", effectId: keyOf(fx).effectId });
  if (seen.ok || missing.ok) return `hidden=${seen.ok ? "accepted" : seen.error.classification}; missing=${missing.ok ? "accepted" : missing.error.classification}`;
  return `hidden=${seen.error.classification}; identical=${JSON.stringify(seen.error) === JSON.stringify(missing.error) ? "yes" : "no"}; position=${seen.error.position}`;
}

RUNS["CS-HIDDEN"] = () => hidden((fx, who, key) => fx.env.facade.decideConsent(who, { ...key, contract: kit(fx), decision: "approve" }));
RUNS["CS-ENDED"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(cancel(fx), decide(fx, approver, "approve"));
    return attemptText(fx);
  });
RUNS["CS-REFUSED"] = () =>
  sequence({ fixture: "F1", port: INVALID }, (fx, ctl) => {
    const ans = attemptText(fx);
    ctl.push(decide(fx, approver, "approve"));
    return ans;
  });
RUNS["CS-ADMITTED"] = () =>
  sequence({}, (fx, ctl) => {
    const ans = attemptText(fx);
    ctl.push(decide(fx, approver, "approve"));
    return ans;
  });
RUNS["CS-UNKNOWN"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "approve", "not-proposed"));
    return attemptText(fx);
  });
RUNS["CS-MALFORMED"] = () =>
  sequence(F1, (fx, ctl) => {
    ctl.push(decide(fx, approver, "maybe"), decide(fx, approver, "approve", "p0", 7));
    return attemptText(fx);
  });
RUNS["CS-VALIDATED-FLOW"] = () => {
  const fx = fixture(F1);
  const first = attemptText(fx);
  const checksBefore = fx.env.spies.checked.length - fx.base.checked;
  const approve = decide(fx, approver, "approve");
  const second = attemptText(fx);
  const checksAfter = fx.env.spies.checked.length - fx.base.checked - checksBefore;
  return `first=${first}; approve=${approve}; second=${second}; checks=${checksBefore}+${checksAfter}`;
};
RUNS["CS-ATTRIBUTION"] = () => {
  const fx = fixture({ fixture: "F1", effects: [effect("p0", { account: "acct-a", resourceVersion: "rv-1" })] });
  const result = fx.env.facade.decideConsent(approver, { ...keyOf(fx), contract: kit(fx), decision: "approve" });
  if (!result.ok || !result.value.accepted) return `not recorded: ${JSON.stringify(result)}`;
  const answered = result.value.consent;
  const view = effectsOf(fx.env, fx.executionId);
  const held = view.consents[0];
  if (held === undefined) return "no record";
  const proposal = view.intents.find((intent) => intent.effectId === held.effectId)?.proposalKey ?? "?";
  return [
    `approver=${held.approver}`,
    `decision=${held.decision}`,
    `effect=${proposal}`,
    `contract=${label(fx, held.contract)}`,
    `operation=${held.operation}`,
    `revision=${held.operationRevision}`,
    `account=${held.account}`,
    `resourceVersion=${held.resourceVersion}`,
    `input=${JSON.stringify(held.input)}`,
    `position=${held.position}`,
    `same-object=${held === answered ? "yes" : "no"}`,
  ].join("; ");
};

RUNS["WD-POWER"] = () =>
  sequence({}, (fx, ctl) => {
    ctl.push(withdraw(fx, caller("app-a")));
    return attemptText(fx);
  });
RUNS["WD-HIDDEN"] = () => hidden((fx, who, key) => fx.env.facade.withdrawEffect(who, key));
RUNS["WD-ENDED"] = () =>
  sequence({}, (fx, ctl) => {
    ctl.push(cancel(fx), withdraw(fx));
    return attemptText(fx);
  });
RUNS["WD-REFUSED"] = () =>
  sequence({ port: INVALID }, (fx, ctl) => {
    const ans = attemptText(fx);
    ctl.push(withdraw(fx));
    return ans;
  });
RUNS["WD-UNKNOWN"] = () =>
  sequence({}, (fx, ctl) => {
    ctl.push(withdraw(fx, author, keyOf(fx, "not-proposed")));
    return attemptText(fx);
  });
RUNS["WD-PENDING"] = () => {
  const fx = fixture();
  const before = fx.env.facade.pendingEffects().length;
  withdraw(fx);
  return `pending-before=${before}; pending-after=${fx.env.facade.pendingEffects().length}`;
};

// -- The admission record (AD) ------------------------------------------------------------------------------------

const yes = (value: boolean): string => (value ? "yes" : "no");

RUNS["AD-1"] = () => {
  const fx = fixture();
  const answer = fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
  const row = effectsOf(fx.env, fx.executionId).attempts[0];
  if (row === undefined || !answer.attempted) return `not admitted: ${answerText(fx, answer)}`;
  return [
    `keys=${Object.keys(row).sort().join(",")}`,
    `ordinal=${row.ordinal}`,
    `contract=${label(fx, row.contract)}`,
    `policy=${row.policy.scope}/v${row.policy.version}/${row.policy.allows.join(",")}/${row.policy.attenuations.join(",") || "-"}`,
    `consent=${row.consent === null ? "-" : row.consent.position}`,
    `receipt=${row.receipt.boundary}/${row.receipt.token}/${row.receipt.position}`,
    `handoff=${row.handoff}`,
    `failure=${row.failure ?? "-"}`,
    `evidence=${row.evidence}`,
    `answer-receipt-same=${yes(answer.receipt === row.receipt)}`,
  ].join("; ");
};

RUNS["AD-2"] = () => {
  const run = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", resolve(TESTS, "sweep/fault-child.ts"), "--scenarios", "K2.2b "], {
    cwd: resolve(TESTS, "../../.."),
    encoding: "utf8",
    timeout: 300_000,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (run.status !== 0) return `sweep exited ${run.status}: ${run.stderr.slice(0, 400)}`;
  const report = JSON.parse(run.stdout) as { scenarios: number; results: { violations: string[] }[] };
  return `scenarios=${report.scenarios}; violations=${report.results.reduce((sum, result) => sum + result.violations.length, 0)}`;
};

RUNS["AD-3"] = () => {
  const fx = fixture();
  const first = fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
  const second = fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
  const duplicate = first.attempted && !second.attempted && second.reason === "already_attempted" ? second : null;
  const sameAttempt = first.attempted && duplicate !== null && duplicate.attemptId === first.attemptId;
  const sameReceipt = first.attempted && duplicate !== null && duplicate.receipt === first.receipt;
  const inv = fx.env.spies.invoked.length - fx.base.invoked;
  return `first=${answerText(fx, first)}; second=${answerText(fx, second)}; same-attempt=${yes(sameAttempt)}; same-receipt=${yes(sameReceipt)}; next=${next(fx)}; inv=${inv}`;
};

/** Outcome, then the steps, then an input and a dispatch: each step's acceptance position. */
function positionsOf(options: FixtureOptions, consent: boolean): string {
  const fx = fixture(options);
  const parts = [`outcome=${fx.outcome?.receipt.position}`];
  if (consent) parts.push(`consent=${decide(fx, approver, "approve").replace(/^approve@/, "")}`);
  const answer = fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
  parts.push(`admission=${answer.attempted ? answer.receipt.position : answerText(fx, answer)}`);
  parts.push(`input=${probe(fx, "after-admission")}`);
  parts.push(`dispatch=${accepted(fx.env.kernel.dispatch(author, fx.executionId, { bound: 8 })).receipt.position}`);
  return parts.join("; ");
}

RUNS["AD-4A"] = () => positionsOf({}, false);
RUNS["AD-4B"] = () => positionsOf(F1, true);

RUNS["AD-5"] = () => {
  const fx = fixture(F1);
  decide(fx, approver, "approve");
  fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
  const view = effectsOf(fx.env, fx.executionId);
  const row = view.attempts[0];
  const record = view.consents[0];
  if (row === undefined || record === undefined) return `row=${row !== undefined}; record=${record !== undefined}`;
  const proposal = view.intents.find((intent) => intent.effectId === record.effectId)?.proposalKey ?? "?";
  const match = row.consent !== null && row.consent.position === record.position && record.decision === "approve" && record.effectId === row.effectId && record.contract === row.contract;
  return `row-consent=${row.consent === null ? "-" : row.consent.position}; record=${record.decision}/${proposal}/${label(fx, record.contract)}/${record.position}; match=${yes(match)}`;
};

RUNS["AD-6"] = () => {
  let configuration = "accepted";
  try {
    EffectMode.createTestEffectCoordinator(
      { driver: recordingDriver(), clock: { now: () => 0 } },
      { adapter: { invoke: () => undefined }, contracts: { check: () => null as never }, admission: { decide: () => "admit" } } as never,
    );
  } catch (error) {
    configuration = error instanceof RangeError ? "RangeError" : `threw ${String(error)}`;
  }
  return `admission-config=${configuration}; exports=${Object.keys(EffectMode).sort().join(",")}`;
};

const snapshotText = (fx: Fixture): string =>
  JSON.stringify({ view: accepted(fx.env.kernel.inspect(author, fx.executionId)), effects: effectsOf(fx.env, fx.executionId), pending: fx.env.facade.pendingEffects() });

/**
 * One attempt that records nothing, measured by a twin: the same setup run twice, once with the attempt,
 * and a probe input in each. The difference of the probes' positions is the positions the attempt
 * consumed. A terminal Execution takes no probe; there the whole observable state before and after the
 * attempt is compared instead.
 */
function noAdmission(setup: () => Fixture, act: (fx: Fixture) => string): string {
  const fx = setup();
  rebase(fx);
  const before = snapshotText(fx);
  const ans = act(fx);
  const rows = effectsOf(fx.env, fx.executionId).attempts.length;
  const inv = fx.env.spies.invoked.length - fx.base.invoked;
  let consumed: string;
  if (terminal(fx)) consumed = snapshotText(fx) === before ? "+0" : "changed";
  else consumed = `+${probe(fx) - probe(setup())}`;
  return `ans=${ans}; rows=${rows}; positions=${consumed}; inv=${inv}`;
}

const NO_ADMISSION: Readonly<Record<string, readonly [() => Fixture, (fx: Fixture) => string]>> = {
  "DENIED-DENY": [() => fixture({ rules: [ALLOW_REPORT, DENY_REPORT] }), (fx) => attemptText(fx)],
  "DENIED-NO-ALLOW": [() => fixture({ rules: [] }), (fx) => attemptText(fx)],
  "DENIED-ATTENUATION": [() => fixture({ rules: [ALLOW_REPORT, NARROW_REPORT] }), (fx) => attemptText(fx)],
  "CONSENT-REQUIRED": [() => fixture(F1), (fx) => attemptText(fx)],
  "CONSENT-DENIED": [
    () => {
      const fx = fixture(F1);
      decide(fx, approver, "deny");
      return fx;
    },
    (fx) => attemptText(fx),
  ],
  WITHDRAWN: [
    () => {
      const fx = fixture();
      withdraw(fx);
      return fx;
    },
    (fx) => attemptText(fx),
  ],
  STALE: [
    () => {
      const fx = fixture();
      fx.env.facade.claimDispatch();
      return fx;
    },
    (fx) => attemptText(fx),
  ],
  UNAVAILABLE: [
    () =>
      fixture({
        port: () => {
          throw new Error("port down");
        },
      }),
    (fx) => attemptText(fx),
  ],
  REFUSED: [() => fixture({ port: INVALID }), (fx) => attemptText(fx)],
  UNKNOWN: [
    () => fixture(),
    (fx) => {
      const other = openExchange(fx.env, "report-18");
      accepted(submit(fx.env, other, { effects: [effect("q0")] }));
      return answerText(fx, fx.env.facade.attemptEffect(fx.O1, { executionId: fx.executionId, effectId: effectIdOf(other.executionId, other.activationId, "q0") }));
    },
  ],
  ENDED: [
    () => {
      const fx = fixture();
      cancel(fx);
      return fx;
    },
    (fx) => attemptText(fx),
  ],
};
for (const [name, [setup, act]] of Object.entries(NO_ADMISSION)) RUNS[`AD-7.${name}`] = () => noAdmission(setup, act);

// The other Execution's creation and Outcome are part of the act but take positions only in that Execution.
RUNS["AD-7.IN-PROGRESS"] = () => {
  const inner = (withAttempt: boolean): { ans: string; rows: number; inv: number; position: number } => {
    const fx = fixture();
    let seen: { ans: string; rows: number; inv: number; position: number } | null = null;
    fx.hooks.check = () => {
      const ans = withAttempt ? attemptText(fx) : "-";
      seen = { ans, rows: effectsOf(fx.env, fx.executionId).attempts.length, inv: fx.env.spies.invoked.length - fx.base.invoked, position: probe(fx) };
    };
    fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
    if (seen === null) return assert.fail("the check never ran");
    return seen;
  };
  const measured = inner(true);
  const twin = inner(false);
  return `ans=${measured.ans}; rows=${measured.rows}; positions=+${measured.position - twin.position}; inv=${measured.inv}`;
};

RUNS["AD-8"] = () => {
  let kept: ActionReport | null = null;
  const fx = fixture({
    invoke: (_request, report) => {
      kept = report;
    },
  });
  const ans = attemptText(fx);
  (kept as ActionReport | null)?.handedOff();
  const report = effectsOf(fx.env, fx.executionId).attempts[0]?.handoff ?? "-";
  return `ans=${ans}; report=${report}; next=${next(fx)}`;
};

RUNS["AD-9"] = () => {
  const fx = fixture();
  const original = fx.outcome as OutcomeAccepted;
  const answer = fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
  probe(fx, "later");
  accepted(fx.env.kernel.dispatch(author, fx.executionId, { bound: 8 }));
  const replay = (): string => {
    const result = fx.env.kernel.submitOutcome(author, envelope(fx.open, fx.parts), fx.open.grant);
    if (!result.ok) return result.error.classification;
    return result.value.replayed && result.value.receipt === original.receipt ? "same" : "different";
  };
  const afterExchange = replay();
  cancel(fx);
  const afterCancel = replay();
  const intent = effectsOf(fx.env, fx.executionId).intents[0];
  const distinct = answer.attempted && (answer.receipt as unknown) !== original.receipt && (answer.receipt.boundary as string) !== original.receipt.boundary;
  return `replay-after-exchange=${afterExchange}; replay-after-cancel=${afterCancel}; intent-receipt=${intent?.receipt === original.receipt ? "same" : "different"}; admission-receipt-distinct=${yes(distinct)}`;
};

// -- Coordinates and identity (CI) --------------------------------------------------------------------------------

/** CI-B.one's identity at base B (b251dfea), the same pin as the manifest row. */
const BASE_B_ONE = "9b6ec4b0154fa0c3a0355de4e536c80773742da67b909cf213f992b33f093929";

const ciEnvelope = (effects?: readonly unknown[], extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  executionId: "exec-ci",
  activationId: "act-ci",
  writerEpoch: 1,
  baseProgressRevision: 0,
  progress: bytes({ phase: "ci" }),
  next: { step: "continue" },
  ...(effects === undefined ? {} : { effects }),
  ...extra,
});

const ciEffect = (proposalKey: string, extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  proposalKey,
  family: "operation",
  operation: "publish_report",
  operationRevision: "2",
  input: bytes({ reportRef: proposalKey }),
  ...extra,
});

/** The captured identity in Effect mode (limit 256); a refusal fails the run. */
function identityOf(value: Record<string, unknown>): string {
  const captured = captureOutcome(value, 16, false, { limit: 256, overCapacity: null });
  if (captured.outcome === null) return assert.fail(`refused: ${JSON.stringify(captured.issues)}`);
  return captured.outcome.identity;
}

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");

const CI_B: Readonly<Record<string, () => Record<string, unknown>>> = {
  k1: () => ciEnvelope(),
  empty: () => ciEnvelope([]),
  one: () => ciEnvelope([ciEffect("p0")]),
  three: () => ciEnvelope([ciEffect("p0"), ciEffect("p1"), ciEffect("p2", { operation: "archive_report", operationRevision: "7", input: bytes({ n: [1, 2, 3] }) })]),
  await: () => ciEnvelope([ciEffect("p0")], { next: { step: "await", wait: { dependencies: [{ effect: "p0" }] } } }),
  emissions: () => ciEnvelope([ciEffect("p0")], { emissions: [{ emissionKey: "e1", value: bytes({ x: 1 }) }] }),
};
for (const [name, make] of Object.entries(CI_B)) RUNS[`CI-B.${name}`] = () => `sha256=${sha256(identityOf(make()))}`;

const distinct = (identities: readonly string[]): string => `distinct=${new Set(identities).size}/${identities.length}`;

RUNS["CI-NEW.distinct"] = () => {
  const variants: readonly Record<string, unknown>[] = [
    {},
    { account: "" },
    { account: "a" },
    { account: "b" },
    { resourceVersion: "" },
    { resourceVersion: "a" },
    { account: "a", resourceVersion: "a" },
    { account: "a", resourceVersion: "b" },
    { account: "b", resourceVersion: "a" },
  ];
  const identities = variants.map((variant) => identityOf(ciEnvelope([ciEffect("p0", variant)])));
  return `${distinct(identities)}; old-equals-absent=${yes(sha256(identities[0] as string) === BASE_B_ONE)}`;
};
RUNS["CI-NEW.mixed"] = () =>
  distinct([
    identityOf(ciEnvelope([ciEffect("p0"), ciEffect("p1", { account: "a" })])),
    identityOf(ciEnvelope([ciEffect("p0", { account: "a" }), ciEffect("p1")])),
    identityOf(ciEnvelope([ciEffect("p0"), ciEffect("p1")])),
  ]);
RUNS["CI-NEW.boundary"] = () =>
  distinct([
    identityOf(ciEnvelope([ciEffect("p0", { account: "ab" }), ciEffect("p1")])),
    identityOf(ciEnvelope([ciEffect("p0", { account: "a" }), ciEffect("p1", { account: "b" })])),
    identityOf(ciEnvelope([ciEffect("p0"), ciEffect("p1", { account: "ab" })])),
  ]);

const outcomeText = (result: Result<OutcomeAccepted, RefusalRecord>): string => (result.ok ? (result.value.replayed ? "replayed" : "accepted") : result.error.classification);

RUNS["CI-REPLAY"] = () => {
  const fx = fixture();
  const exact = outcomeText(submit(fx.env, fx.open, fx.parts));
  const account = outcomeText(submit(fx.env, fx.open, { effects: [effect("p0", { account: "acct-b" })] }));
  const resourceVersion = outcomeText(submit(fx.env, fx.open, { effects: [effect("p0", { account: "acct-a", resourceVersion: "" })] }));
  return `exact=${exact}; account=${account}; resourceVersion=${resourceVersion}; intents=${effectsOf(fx.env, fx.executionId).intents.length}`;
};
RUNS["CI-MUTATE"] = () => {
  const fx = fixture();
  (fx.parts.effects[0] as Record<string, unknown>)["account"] = "acct-z";
  fx.env.facade.attemptEffect(fx.O1, keyOf(fx));
  return `intent=${effectsOf(fx.env, fx.executionId).intents[0]?.account}; request=${fx.env.spies.invoked[0]?.account}`;
};
RUNS["CI-CARRY"] = () => {
  const fx = fixture({ effects: [effect("p0", { account: "acct-a", resourceVersion: "rv-1" }), effect("p1")] });
  const pair = (holder: { readonly account: string | null; readonly resourceVersion: string | null }) => `${holder.account ?? "null"}/${holder.resourceVersion ?? "null"}`;
  const view = effectsOf(fx.env, fx.executionId).intents.map(pair).join("|");
  attemptText(fx, "p0");
  attemptText(fx, "p1");
  return `view=${view}; request=${fx.env.spies.invoked.map(pair).join("|")}`;
};
RUNS["CI-REJECT"] = () => {
  const fx = fixture({ outcome: false });
  const account = outcomeText(submit(fx.env, fx.open, { effects: [effect("p0", { account: 7 })] }));
  const resourceVersion = outcomeText(submit(fx.env, fx.open, { effects: [effect("p0", { resourceVersion: "\ud800" })] }));
  return `account=${account}; resourceVersion=${resourceVersion}; intents=${effectsOf(fx.env, fx.executionId).intents.length}`;
};

/** Base B's identity block for Effect proposals (outcome.ts at b251dfea, lines 909-921), verbatim. */
const BASE_B_BLOCK = [
  "  // Effect mode's proposals join the identity only when present, so a K1-mode Outcome packs as before.",
  "  const effects = PrimordialObjectFreeze(proposals.effects);",
  "  if (effects.length > 0) {",
  "    const effectParts: string[] = [];",
  "    for (let index = 0; index < effects.length; index += 1) {",
  "      const effect = readAt(effects, index) as CapturedEffect;",
  "      appendOwn(effectParts, effect.proposalKey);",
  "      appendOwn(effectParts, effect.operation);",
  "      appendOwn(effectParts, effect.operationRevision);",
  "      appendOwn(effectParts, effect.input.canonical);",
  "    }",
  "    appendOwn(identityParts, `${effects.length}`);",
  "    appendOwn(identityParts, packIdentity(effectParts));",
  "",
].join("\n");

RUNS["CI-STRUCT"] = () => {
  const source = readFileSync(resolve(TESTS, "../src/outcome.ts"), "utf8");
  const pieces = source.split(BASE_B_BLOCK);
  if (pieces.length !== 2) return `b-block=${pieces.length === 1 ? "absent" : "repeated"}`;
  const after = pieces[1] as string;
  const end = after.indexOf("const identity = packIdentity(identityParts);");
  const code = after
    .slice(0, end)
    .split("\n")
    .filter((line) => !line.trim().startsWith("//"))
    .join("\n")
    .trim();
  const guarded = code.startsWith("if (coordinatesPresent(effects)) {") && code.split("appendOwn(identityParts").length === 2;
  return `b-block=present; extension=${guarded ? "guarded" : "unguarded"}`;
};

// Review B-01 and B-02, controls.mjs: a namespace accessor that would complete another control while
// attribution runs. HOST-INPUT-01 (design 01 §3, §8.9): the entry copy refuses the accessor before it
// runs, so the nested control never happens, nothing is recorded, and the next attempt meets the fixture
// unchanged. ABL-B15 and ABL-B16, which needed these schedules, are retired as equivalent.
const CS_NS: readonly (readonly ["withdraw" | "approve", "withdraw" | "approve" | "deny" | "attempt" | "cancel", FixtureOptions])[] = [
  ["approve", "withdraw", F1],
  ["withdraw", "approve", F1],
  ["approve", "deny", F1],
  ["withdraw", "withdraw", {}],
  ["withdraw", "attempt", {}],
  ["withdraw", "cancel", {}],
  ["approve", "attempt", {}],
  ["approve", "cancel", {}],
];
for (const [outer, inner, options] of CS_NS) {
  RUNS[`CS-NS-${outer}-${inner}`] = () => {
    const { fx, state } = trackedFixture(options);
    const count = counter();
    const nestedControl = (): void => {
      if (inner === "attempt") fx.env.effects.attemptEffect(keyOf(fx));
      else if (inner === "cancel") cancel(fx);
      else if (inner === "withdraw") withdraw(fx);
      else decide(fx, approver, inner);
    };
    const actor = {
      ...approver,
      get namespace() {
        count.reads++;
        nestedControl();
        return approver.namespace;
      },
    };
    const before = countersOf(fx.env, state, fx.executionId);
    const result = outer === "withdraw" ? fx.env.facade.withdrawEffect(actor, keyOf(fx)) : fx.env.facade.decideConsent(actor, { ...keyOf(fx), contract: kit(fx), decision: "approve" });
    assert.ok(!result.ok, "the copy refuses the accessor");
    const ans = refusalText(result.error);
    const changed = stateText(before, countersOf(fx.env, state, fx.executionId));
    const view = effectsOf(fx.env, fx.executionId);
    assert.deepEqual([view.consents, view.withdrawals, view.attempts, view.refusals], [[], [], [], []], "nothing is recorded");
    return `ans=${ans}; reads=${count.reads}; state=${changed}; attempt=${attemptText(fx)}; next=${next(fx)}`;
  };
}

for (const end of ["cancel", "fail"]) {
  RUNS[`WD-LATE-${end}`] = () => {
    const { fx, reader } = trackedFixture({});
    const original = fx.env.effects.attemptEffect(keyOf(fx));
    assert.ok(original.attempted);
    const publicReceipts = accepted(fx.env.kernel.inspect(author, fx.executionId)).receipts;
    assert.deepEqual(publicReceipts.map(receipt => receipt.position), [1, 2, 3]);
    const before = reader.version;
    const live = lateWithdrawal(fx, original);
    assert.equal(reader.version, before);
    if (end === "cancel") accepted(fx.env.kernel.cancelExecution(author, fx.executionId));
    else accepted(submit(fx.env, dispatchNext(fx.env, fx.executionId), { next: { step: "fail", error: "failed" } }));
    const ended = reader.version;
    const snapshot = snapshotText(fx);
    const unauthorized = withdraw(fx, caller("app-a"));
    const late = lateWithdrawal(fx, original);
    const again = attemptText(fx);
    assert.equal(reader.version, ended);
    assert.equal(snapshotText(fx), snapshot);
    assert.deepEqual(effectsOf(fx.env, fx.executionId).withdrawals, []);
    return `${live}|${unauthorized}|${late}; again=${again}; inv=${fx.env.spies.invoked.length}`;
  };
}

// R01-03: refuse the whole Outcome, then omit the field in the same exchange.
for (const key of ["account", "resourceVersion"] as const) {
  RUNS[`CI-PRESENCE-${key}`] = () => {
    const failures = [];
    for (const getter of [false, true]) {
      const fx = fixture({ outcome: false });
      let reads = 0;
      const invalid = effect("p0");
      Object.defineProperty(invalid, key, getter ? { get() { reads++; return undefined; } } : { value: undefined });
      const result = submit(fx.env, fx.open, { effects: [effect("other"), invalid] });
      assert.ok(!result.ok);
      failures.push(result.error.classification);
      assert.equal(reads, Number(getter));
      assert.deepEqual(effectsOf(fx.env, fx.executionId).intents, []);
      const fresh = accepted(submit(fx.env, fx.open, { effects: [effect("other"), effect("p0")] }));
      assert.equal(fresh.replayed, false);
      assert.equal(fresh.receipt.position, 3);
      assert.equal(effectsOf(fx.env, fx.executionId).intents[1]?.[key], null);
    }
    let reads = 0;
    const empty = { ...effect("empty"), get [key]() { reads++; return ""; } };
    const inherited = Object.assign(Object.create({ [key]: "ambient" }), effect("inherited"));
    const fx = fixture({ effects: [empty, inherited] });
    const { intents } = effectsOf(fx.env, fx.executionId);
    assert.equal(reads, 1);
    return `${failures.join(",")}; omitted=null; empty=${JSON.stringify(intents[0]?.[key])}; inherited=${intents[1]?.[key]}`;
  };
}

RUNS["AD-RETIRED"] = () => {
  const { contracts, adapter } = effectKernel();
  let reads = 0;
  class Stale {
    get admission() { reads++; return undefined; }
  }
  const answers = [{}, { admission: undefined }, { get admission() { reads++; return undefined; } }, new Stale()].map(option => {
    try {
      EffectMode.createTestEffectCoordinator({ driver: recordingDriver(), clock: { now: () => 0 } }, Object.assign(option, { contracts, adapter }) as never);
      return "ok";
    } catch (error) {
      assert.ok(error instanceof RangeError);
      return error.name;
    }
  });
  assert.equal(reads, 0);
  return answers.join(",");
};

// R01-07: hold intent count fixed while the accepted-Outcome collection grows.
RUNS["AD-HISTORY"] = () => {
  const series = [0, 16, 64].map(count => {
    const fx = fixture();
    for (let i = 0; i < count; i++) accepted(submit(fx.env, dispatchNext(fx.env, fx.executionId)));
    const pending = fx.env.facade.pendingEffects();
    assert.deepEqual(pending, [keyOf(fx)]);
    assert.ok(fx.env.effects.attemptEffect(keyOf(fx)).attempted);
    return `${pending.length}/${fx.env.spies.invoked.length}`;
  });
  return `pending/admitted=${series.join(",")}`;
};

RUNS["DE-PRE-CREATE"] = () => {
  const { facade } = effectKernel({ claim: false, rules: [] });
  const owner = facade.claimDispatch();
  const change = facade.addPolicyRule(ALLOW_REPORT);
  assert.equal(facade.inspectPolicy("tenant-a").version, 1);
  return `epoch=${owner.epoch}; policy=${policyText(change)}; pending=${facade.pendingEffects().length}`;
};

/** Every run, by manifest row ID (ABL rows are the ablation runner's). */
export const ADMISSION_RUNS: Readonly<Record<string, () => string>> = Object.freeze(RUNS);

/** One row's observation; a throw is observed as its message. */
export function observe(id: string): string {
  const run = ADMISSION_RUNS[id];
  if (run === undefined) return `no run for ${id}`;
  try {
    return run();
  } catch (error) {
    return `threw: ${error instanceof Error ? error.message : String(error)}`;
  }
}
