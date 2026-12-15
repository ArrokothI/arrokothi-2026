/**
 * HOST-INPUT-01 round 2 (design 02 §1 and §2; review 01 HI-R01-01 and HI-R01-02): the descriptor queries an
 * entry copy makes, row by row of `host-input-reads.json`, which was committed before this file.
 *
 * Counting replaces `Object.getOwnPropertyDescriptor` and `Reflect.ownKeys` with wrappers, then loads its
 * own instance of the Kernel's modules (the imports below are dynamic for that reason), so the copier's
 * load-time references are the wrappers and the counts do not depend on how the copier spells its reads.
 * Only objects a row marks are counted, and only during the row's call. `node --test` runs this file in its
 * own process; no registry case runs it.
 *
 * Own instance: a resolve hook marks each relative import made from this file, and from every module it
 * marks, with the query `?host-input-reads`, so each of them loads once more, after the wrappers. A process
 * that loaded the Kernel before this file ran, such as one under the poison sweep's preload, keeps its own
 * instance; this file's calls go to the marked one, which that preload neither wraps nor poisons.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MARK = "host-input-reads";
const SELF = import.meta.url;
registerHooks({
  resolve(specifier, context, nextResolve) {
    const parent = context.parentURL;
    const marked = parent !== undefined && (parent === SELF || new URL(parent).searchParams.has(MARK));
    if (!marked || !(specifier.startsWith("./") || specifier.startsWith("../"))) return nextResolve(specifier, context);
    const url = new URL(specifier, parent);
    url.search = `?${MARK}`;
    return { url: url.href, shortCircuit: true };
  },
});

const PrimordialDescriptor = Object.getOwnPropertyDescriptor;
const PrimordialOwnKeys = Reflect.ownKeys;
const labels = new Map<unknown, string>();
const counts = new Map<string, Map<string, number>>();
let counting = false;
const bump = (target: unknown, key: string): void => {
  const label = labels.get(target);
  if (!counting || label === undefined) return;
  const map = counts.get(label) ?? new Map<string, number>();
  map.set(key, (map.get(key) ?? 0) + 1);
  counts.set(label, map);
};
Object.getOwnPropertyDescriptor = function countedDescriptor(target: unknown, key: PropertyKey) {
  bump(target, String(key));
  return PrimordialDescriptor(target, key);
} as typeof Object.getOwnPropertyDescriptor;
Reflect.ownKeys = function countedOwnKeys(target: object) {
  bump(target, "ownKeys");
  return PrimordialOwnKeys(target);
} as typeof Reflect.ownKeys;

const { POLICY_CONTRACT } = await import("../src/admission.ts");
const { approver, fixture, F1, keyOf, kit } = await import("./admission-runs.ts");
const { author, bytes, effectKernel, KIT_OPERATION } = await import("./effects-kit.ts");
type Fixture = ReturnType<typeof fixture>;
type Env = ReturnType<typeof effectKernel>;

interface ReadRow {
  readonly criterion: string;
  readonly setup: string;
  readonly call: string;
  readonly answer: string;
  readonly counts: Readonly<Record<string, Readonly<Record<string, number>>>>;
}

const TESTS = dirname(fileURLToPath(import.meta.url));
const ROWS: Readonly<Record<string, ReadRow>> = JSON.parse(readFileSync(resolve(TESTS, "host-input-reads.json"), "utf8")).rows;

/** Getter, setter and trap calls; every row requires zero. */
let hostCalls = 0;
const counted = <T extends object>(holder: T, key: string): T =>
  Object.defineProperty(holder, key, {
    get() {
      hostCalls++;
      return "never";
    },
    enumerable: true,
    configurable: true,
  });

/** An empty object with `depth` empty objects between it and `Object.prototype`, every one marked `chain`. */
function chain(depth: number, own: Record<string, unknown> = {}): object {
  let prototype: object = Object.prototype;
  for (let level = 0; level < depth; level += 1) {
    prototype = Object.create(prototype) as object;
    labels.set(prototype, "chain");
  }
  const head = Object.assign(Object.create(prototype) as object, own);
  labels.set(head, "chain");
  return head;
}

const mark = <T>(value: T, label: string): T => {
  labels.set(value, label);
  return value;
};

/** The answer texts of the file's grammar. */
const thrown = (error: unknown): string => (error instanceof Error ? `threw:${error.constructor.name}[${error.message}]` : `threw:${String(error)}`);
const ruleText = (change: { readonly accepted: boolean; readonly changed?: boolean; readonly version?: number; readonly code?: string; readonly path?: string }): string =>
  change.accepted ? `accepted ${change.changed ? "changed" : "same"} v=${change.version}` : `refused ${change.code} @${change.path}`;
const resultText = (result: { readonly ok: boolean; readonly error?: { readonly classification: string }; readonly value?: unknown }, accepted: (value: never) => string): string =>
  result.ok ? accepted(result.value as never) : `refused:${result.error!.classification}`;

const K = (): Env => effectKernel({ rules: [], claim: false });
const F0 = (): Fixture => fixture({});
const FF1 = (): Fixture => fixture(F1);
const attenuation = (extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  ruleId: "r8",
  contract: POLICY_CONTRACT,
  scope: "tenant-a",
  kind: "attenuate",
  operation: KIT_OPERATION,
  ...extra,
});
const allowMembers = (kind = "allow"): Record<string, unknown> => ({ ruleId: "a1", contract: POLICY_CONTRACT, scope: "tenant-a", kind, operation: KIT_OPERATION });

/** Each row's call: it marks its objects, and returns a thunk that makes the call and answers its text. */
const RUNS: Record<string, () => () => string> = {
  "R01-rule-eight-fields": () => {
    const env = K();
    const accounts = mark(["one", "two"], "accounts");
    const revisions = mark(["2"], "revisions");
    const rule = mark(attenuation({ accounts, revisions, consent: "required" }), "rule");
    return () => ruleText(env.facade.addPolicyRule(rule));
  },
  "R01-rule-absent-over-prototype": () => {
    const env = K();
    const mid = mark({}, "mid");
    const rule = mark(Object.assign(Object.create(mid) as object, allowMembers()), "rule");
    return () => ruleText(env.facade.addPolicyRule(rule));
  },
  "R01-rule-accessor-before-unknown": () => {
    const env = K();
    const rule: Record<string, unknown> = { ruleId: "a1", contract: POLICY_CONTRACT, scope: "tenant-a" };
    counted(rule, "kind");
    rule.operation = KIT_OPERATION;
    rule.priority = 1;
    mark(rule, "rule");
    return () => ruleText(env.facade.addPolicyRule(rule));
  },
  "R01-rule-unknown-before-accessor": () => {
    const env = K();
    const rule: Record<string, unknown> = { priority: 1, ruleId: "a1", contract: POLICY_CONTRACT, scope: "tenant-a" };
    counted(rule, "kind");
    rule.operation = KIT_OPERATION;
    mark(rule, "rule");
    return () => ruleText(env.facade.addPolicyRule(rule));
  },
  "R01-rule-inherited-before-content": () => {
    const env = K();
    const mid = mark({ accounts: ["a"] }, "mid");
    const rule = mark(Object.assign(Object.create(mid) as object, allowMembers("grant")), "rule");
    return () => ruleText(env.facade.addPolicyRule(rule));
  },
  "R01-caller-lists": () => {
    const fx = F0();
    const caller = mark(
      {
        namespace: "app-a",
        scopes: mark(["tenant-a"], "scopes"),
        controlScopes: mark(["tenant-a"], "controlScopes"),
        cancelScopes: mark(["tenant-a", "tenant-b"], "cancelScopes"),
      },
      "caller",
    );
    return () => resultText(fx.env.kernel.inspect(caller, fx.executionId), (view: { state: string }) => `accepted:${view.state}`);
  },
  "R01-approver-lists": () => {
    const fx = FF1();
    const who = mark({ ...author, approveScopes: mark(["tenant-a"], "approveScopes") }, "approver");
    return () => {
      const result = fx.env.facade.decideConsent(who, { ...keyOf(fx), contract: kit(fx), decision: "approve" });
      return resultText(result, (answer: { accepted: boolean; consent: { decision: string; position: number }; reason: string }) =>
        answer.accepted ? `${answer.consent.decision}@${answer.consent.position}` : answer.reason,
      );
    };
  },
  "R01-caller-absent-over-prototype": () => {
    const fx = F0();
    const mid = mark({}, "mid");
    const caller = mark(Object.assign(Object.create(mid) as object, { namespace: "app-a", scopes: ["tenant-a"] }), "caller");
    return () => resultText(fx.env.kernel.inspect(caller as never, fx.executionId), (view: { state: string }) => `accepted:${view.state}`);
  },
  "R02-remove-scope-chain": () => {
    const env = K();
    const scope = chain(32);
    return () => ruleText(env.facade.removePolicyRule(scope as never, "r"));
  },
  "R02-inspect-policy-chain": () => {
    const env = K();
    const scope = chain(32);
    return () => {
      try {
        return `returned:${env.facade.inspectPolicy(scope as never).version}`;
      } catch (error) {
        return thrown(error);
      }
    };
  },
};

for (const depth of [0, 1, 32]) {
  RUNS[`R02-withdraw-key-depth-${depth}`] = () => {
    const fx = F0();
    const key = chain(depth);
    return () => resultText(fx.env.facade.withdrawEffect(author, key as never), () => "accepted");
  };
  RUNS[`R02-consent-request-depth-${depth}`] = () => {
    const fx = FF1();
    const request = chain(depth);
    return () => resultText(fx.env.facade.decideConsent(approver, request as never), () => "accepted");
  };
  RUNS[`R02-attempt-key-depth-${depth}`] = () => {
    const fx = F0();
    const key = chain(depth);
    return () => {
      const answer = fx.env.facade.attemptEffect(fx.O1, key as never);
      return answer.attempted ? "attempted" : answer.reason;
    };
  };
  RUNS[`R02-rule-depth-${depth}`] = () => {
    const env = K();
    const rule = chain(depth);
    return () => ruleText(env.facade.addPolicyRule(rule));
  };
  RUNS[`R02-inspect-effects-caller-depth-${depth}`] = () => {
    const fx = F0();
    const caller = chain(depth, { namespace: "app-a", scopes: ["tenant-a"] });
    return () => resultText(fx.env.facade.inspectEffects(caller as never, fx.executionId), () => "accepted");
  };
}

const executed = new Set<string>();

for (const [id, row] of Object.entries(ROWS)) {
  test(`${id}: ${row.call}`, () => {
    const run = RUNS[id];
    assert.ok(run, `a run exists for ${id}`);
    executed.add(id);
    labels.clear();
    counts.clear();
    hostCalls = 0;
    const call = run();
    counting = true;
    let answer: string;
    try {
      answer = call();
    } catch (error) {
      answer = thrown(error);
    } finally {
      counting = false;
    }
    const observed: Record<string, Record<string, number>> = {};
    for (const label of new Set(labels.values())) {
      observed[label] = Object.fromEntries([...(counts.get(label) ?? new Map<string, number>())].sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)));
    }
    const expected: Record<string, Record<string, number>> = {};
    for (const label of Object.keys(observed)) {
      const want = row.counts[label] ?? {};
      expected[label] = Object.fromEntries(Object.entries(want).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)));
    }
    assert.deepEqual(Object.keys(row.counts).filter((label) => !(label in observed)), [], "every expected label was marked");
    assert.equal(answer, row.answer);
    assert.deepEqual(observed, expected);
    assert.equal(hostCalls, 0, "no getter, setter or trap ran");
  });
}

test("host-input-reads.json: every row ran exactly once, and no run lacks a row", () => {
  assert.deepEqual([...executed].sort(), Object.keys(ROWS).sort());
  assert.deepEqual(Object.keys(RUNS).sort(), Object.keys(ROWS).sort());
});
