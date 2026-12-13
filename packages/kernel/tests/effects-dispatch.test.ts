/**
 * The host-pumped dispatcher on the internal facade (design 01; design 02 §§ 5, 6, 8):
 *
 * - K21-5: dispatch only from committed records; the attempt is recorded before the adapter runs;
 * - K21-6: one failed attempt disturbs nothing else, and is never retried automatically;
 * - the finite admission re-entry guard (D01-CHK-02), entered through the contract check since K2.2b;
 * - cross-Effect report isolation and the unknown external result, with SPARK-39195 (D01-CHK-03);
 * - owner choice 01, decisions 7 (completion) and 8 (terminal fence), and decision 9 as K2.2b's owner
 *   choice B-01 decision 3 amends it: an admission takes one acceptance position and one receipt.
 */

import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { effectIdOf } from "../src/effect-dispatch.ts";
import type { ActionReport } from "../src/effect-mode.ts";
import { accepted, refused } from "./harness.ts";
import { author, bytes, dispatchNext, effect, effectKernel, effectsOf, kitContract, openExchange, snapshot, submit, type EffectKernel, type Open } from "./effects-kit.ts";

/** Accepts one Outcome proposing `keys` and returns the Effect IDs, in proposed order. */
function propose(env: EffectKernel, open: Open, keys: readonly string[]): string[] {
  accepted(submit(env, open, { effects: keys.map((key) => effect(key)) }));
  return keys.map((key) => effectIdOf(open.executionId, open.activationId, key));
}

const attempt = (env: EffectKernel, open: Open, effectId: string) => env.effects.attemptEffect({ executionId: open.executionId, effectId });
const rowOf = (env: EffectKernel, open: Open, effectId: string) => effectsOf(env, open.executionId).attempts.find((row) => row.effectId === effectId);
/** K2.2b: the duplicate's answer names the original attempt and carries the same receipt object. */
const alreadyAttempted = (env: EffectKernel, open: Open, effectId: string) => {
  const row = rowOf(env, open, effectId)!;
  return { attempted: false, reason: "already_attempted", attemptId: row.attemptId, receipt: row.receipt };
};
/** K2.2b: the policy the kit's default rule admits under. */
const KIT_POLICY = { scope: "tenant-a", version: 1, allows: ["allow-report"], attenuations: [] };

describe("K21-5: dispatch reads committed records and records the attempt first", () => {
  test("the adapter, inspecting at invocation, sees its own pending attempt row", () => {
    const seen: unknown[] = [];
    let open: Open | undefined;
    const env: EffectKernel = effectKernel({
      invoke: (request, report) => {
        seen.push(effectsOf(env, open!.executionId).attempts.map((row) => ({ ...row })));
        assert.equal(request.input !== undefined, true);
        report.handedOff();
      },
    });
    open = openExchange(env);
    const [e1] = propose(env, open, ["p0"]);
    const answer = attempt(env, open, e1!);
    assert.equal(answer.attempted, true);
    assert.ok(answer.attempted);
    // K2.2a: the row carries the contract the check answered with. K2.2b: it is the admission record.
    assert.deepEqual(seen, [
      [{ attemptId: answer.attemptId, effectId: e1, ordinal: 1, contract: kitContract(env), policy: KIT_POLICY, consent: null, receipt: answer.receipt, handoff: "pending", failure: null, evidence: "none" }],
    ]);
    assert.equal(answer.handoff, "handed_off");
    assert.deepEqual(env.spies.invoked[0], {
      executionId: open.executionId,
      effectId: e1,
      attemptId: answer.attemptId,
      operation: "publish_report",
      operationRevision: "2",
      input: { reportRef: "p0" },
      account: null,
      resourceVersion: null,
    });
  });

  test("an Effect ID a refused proposal would have had, and a real Effect ID with another Execution, are unknown", () => {
    const env = effectKernel();
    const open = openExchange(env);
    refused(submit(env, open, { effects: [effect("p0"), effect("p0")] }));
    assert.deepEqual(attempt(env, open, effectIdOf(open.executionId, open.activationId, "p0")), { attempted: false, reason: "unknown_effect" });
    const other = openExchange(env, "report-18");
    const [real] = propose(env, open, ["p1"]);
    assert.deepEqual(env.effects.attemptEffect({ executionId: other.executionId, effectId: real! }), { attempted: false, reason: "unknown_effect" });
    assert.deepEqual(env.effects.attemptEffect({ executionId: 42, effectId: real } as never), { attempted: false, reason: "unknown_effect" });
    assert.equal(env.spies.checked.length + env.spies.invoked.length, 0);
  });
});

describe("K21-6: one failed attempt disturbs nothing else", () => {
  test("E1 hands off, E2's adapter throws: E2 is failed, E1 and both intents untouched, no retry", () => {
    const env = effectKernel({
      invoke: (request, report) => {
        if (request.effectId.includes("p1")) throw new Error("adapter crashed");
        report.handedOff();
      },
    });
    const open = openExchange(env);
    const [e1, e2] = propose(env, open, ["p0", "p1"]);
    attempt(env, open, e1!);
    const e1Row = rowOf(env, open, e1!);
    assert.equal(attempt(env, open, e2!).attempted, true);
    assert.deepEqual(rowOf(env, open, e1!), e1Row);
    assert.equal(rowOf(env, open, e2!)?.handoff, "failed");
    assert.equal(rowOf(env, open, e2!)?.failure, "Action adapter failed");
    assert.equal(effectsOf(env, open.executionId).intents.length, 2);
    assert.deepEqual(attempt(env, open, e2!), alreadyAttempted(env, open, e2!));
    assert.equal(env.spies.invoked.length, 2);
    assert.deepEqual(env.effects.pendingEffects(), []);
  });

  test("a failure reason is bounded, and the first report wins either way round", () => {
    const orders: [string, (report: ActionReport) => void, string, string | null][] = [
      ["a long failure", (report) => report.failed("x".repeat(2000)), "failed", "x".repeat(1024)],
      ["report then throw", (report) => { report.handedOff(); throw new Error("late throw"); }, "handed_off", null],
      ["throw then a late report", (report) => { setReport(report); throw "boom"; }, "failed", "boom"],
    ];
    let retained: ActionReport | undefined;
    const setReport = (report: ActionReport): void => {
      retained = report;
    };
    for (const [name, behave, handoff, failure] of orders) {
      const env = effectKernel({ invoke: (_request, report) => behave(report) });
      const open = openExchange(env);
      const [e1] = propose(env, open, ["p0"]);
      attempt(env, open, e1!);
      retained?.handedOff();
      retained = undefined;
      assert.equal(rowOf(env, open, e1!)?.handoff, handoff, name);
      assert.equal(rowOf(env, open, e1!)?.failure, failure, name);
    }
  });

  test("SPARK-39195: the adapter commits externally, then reports failure; nothing is inferred or retried", () => {
    let externalCommits = 0;
    const env = effectKernel({
      invoke: (_request, report) => {
        externalCommits += 1;
        report.failed("container lost after commit");
      },
    });
    const open = openExchange(env);
    const [e1] = propose(env, open, ["p0"]);
    attempt(env, open, e1!);
    assert.deepEqual(rowOf(env, open, e1!), {
      attemptId: rowOf(env, open, e1!)!.attemptId,
      effectId: e1,
      ordinal: 1,
      contract: kitContract(env),
      policy: KIT_POLICY,
      consent: null,
      receipt: rowOf(env, open, e1!)!.receipt,
      handoff: "failed",
      failure: "container lost after commit",
      evidence: "none",
    });
    assert.deepEqual(attempt(env, open, e1!), alreadyAttempted(env, open, e1!));
    assert.equal(externalCommits, 1);
    assert.equal(env.spies.invoked.length, 1);
    assert.deepEqual(env.effects.pendingEffects(), []);
    const next = dispatchNext(env, open.executionId);
    const completion = refused(submit(env, next, { next: { step: "complete", result: { ok: true } } }));
    assert.match(completion.reason, /completion_obligations_outstanding/);
  });
});

// K2.2b: the test hook is gone. Re-entry goes through the contract check, which runs foreign code at the
// place the hook did (design B-01 §1.7).
describe("design 02 § 5: the admission re-entry guard is finite", () => {
  for (const times of [1, 100]) {
    test(`same-Effect re-entry ${times} time(s) from the check: every inner call is admission_in_progress; one row, one send`, () => {
      const inner: unknown[] = [];
      let open: Open | undefined;
      let e1: string | undefined;
      const env: EffectKernel = effectKernel({
        check: (request, _spies, real) => {
          for (let index = 0; index < times; index += 1) inner.push(env.effects.attemptEffect({ executionId: open!.executionId, effectId: e1! }));
          return real(request);
        },
      });
      open = openExchange(env);
      [e1] = propose(env, open, ["p0"]);
      assert.equal(attempt(env, open, e1!).attempted, true);
      assert.equal(inner.length, times);
      for (const answer of inner) assert.deepEqual(answer, { attempted: false, reason: "admission_in_progress" });
      assert.equal(env.spies.checked.length, 1);
      assert.equal(env.spies.invoked.length, 1);
      assert.equal(effectsOf(env, open.executionId).attempts.length, 1);
    });
  }

  test("other-Effect re-entry: E2 is attempted inside E1's check; each has one row and one send", () => {
    let open: Open | undefined;
    let ids: string[] = [];
    const env: EffectKernel = effectKernel({
      check: (request, spies, real) => {
        if (spies.checked.length === 1) assert.equal(env.effects.attemptEffect({ executionId: open!.executionId, effectId: ids[1]! }).attempted, true);
        return real(request);
      },
    });
    open = openExchange(env);
    ids = propose(env, open, ["p0", "p1"]);
    assert.equal(attempt(env, open, ids[0]!).attempted, true);
    assert.deepEqual(effectsOf(env, open.executionId).attempts.map((row) => row.effectId).sort(), [...ids].sort());
    assert.equal(env.spies.invoked.length, 2);
  });

  test("an unusable first answer records nothing, and the guard is cleared", () => {
    for (const unusable of [() => { throw new Error("catalog down"); }, () => null, () => ({ verdict: "maybe" })]) {
      const env = effectKernel({ check: (request, spies, real) => (spies.checked.length === 1 ? unusable() : real(request)) });
      const open = openExchange(env);
      const [e1] = propose(env, open, ["p0"]);
      assert.deepEqual(attempt(env, open, e1!), { attempted: false, reason: "contract_unavailable" });
      assert.deepEqual(effectsOf(env, open.executionId).attempts, []);
      assert.equal(attempt(env, open, e1!).attempted, true, "the check runs again: the guard was cleared");
    }
  });

  test("a policy denial records nothing; the Effect stays pending and admits once a rule allows it", () => {
    const env = effectKernel({ rules: [] });
    const open = openExchange(env);
    const [e1] = propose(env, open, ["p0"]);
    assert.deepEqual(attempt(env, open, e1!), { attempted: false, reason: "denied", policy: "no_allow", rules: [] });
    assert.deepEqual(effectsOf(env, open.executionId).attempts, []);
    assert.equal(env.effects.pendingEffects().length, 1);
    assert.equal(env.facade.addPolicyRule({ ruleId: "allow-report", contract: "arrokothi.policy/k2.2b/1", scope: "tenant-a", kind: "allow", operation: "publish_report" }).accepted, true);
    assert.equal(attempt(env, open, e1!).attempted, true);
  });

  test("DB01-CHK-04: a port or adapter method replaced after installation is never read or called", () => {
    const env = effectKernel();
    const open = openExchange(env);
    const [e1] = propose(env, open, ["p0"]);
    const reads: string[] = [];
    const calls: string[] = [];
    for (const [holder, key] of [[env.contracts, "check"], [env.adapter, "invoke"]] as const) {
      Object.defineProperty(holder, key, {
        get() {
          reads.push(key);
          return () => calls.push(key);
        },
      });
    }
    const answer = attempt(env, open, e1!);
    assert.deepEqual(reads, []);
    assert.deepEqual(calls, []);
    assert.equal(answer.attempted, true);
    assert.equal(env.spies.checked.length, 1, "the check installed at construction ran");
    assert.equal(env.spies.invoked.length, 1, "the adapter installed at construction ran");
  });

  test("an Execution ended during the contract check gets no row and no send", () => {
    const endings: [string, (env: EffectKernel, open: Open) => void][] = [
      ["cancellation", (env, open) => accepted(env.kernel.cancelExecution(author, open.executionId))],
      ["a failing Outcome", (env, open) => accepted(submit(env, dispatchNext(env, open.executionId), { next: { step: "fail", error: { why: "x" } } }))],
    ];
    for (const [name, end] of endings) {
      let open: Open | undefined;
      const env: EffectKernel = effectKernel({
        check: (request, _spies, real) => {
          end(env, open!);
          return real(request);
        },
      });
      open = openExchange(env);
      const [e1] = propose(env, open, ["p0"]);
      assert.deepEqual(attempt(env, open, e1!), { attempted: false, reason: "execution_ended" }, name);
      assert.deepEqual(effectsOf(env, open.executionId).attempts, [], name);
      assert.equal(env.spies.invoked.length, 0, name);
      assert.equal(effectsOf(env, open.executionId).intents.length, 1, `${name}: the intent survives`);
    }
  });

  test("re-entry from inside the adapter answers already_attempted", () => {
    const inner: unknown[] = [];
    let open: Open | undefined;
    const env: EffectKernel = effectKernel({
      invoke: (request, report) => {
        inner.push(env.effects.attemptEffect({ executionId: open!.executionId, effectId: request.effectId }));
        report.handedOff();
      },
    });
    open = openExchange(env);
    const [e1] = propose(env, open, ["p0"]);
    attempt(env, open, e1!);
    assert.deepEqual(inner, [alreadyAttempted(env, open, e1!)]);
  });
});

describe("design 02 § 6: a report settles its own row only", () => {
  /** An adapter that retains every capability and reports nothing by itself. */
  const retaining = (): EffectKernel => effectKernel({ invoke: () => undefined });

  for (const order of ["E1 first", "E2 first"] as const) {
    test(`two pending attempts, reported ${order}`, () => {
      const env = retaining();
      const open = openExchange(env);
      const ids = propose(env, open, ["p0", "p1"]);
      attempt(env, open, ids[0]!);
      attempt(env, open, ids[1]!);
      const [r1, r2] = env.spies.reports;
      const steps: [string, () => void][] =
        order === "E1 first"
          ? [[ids[0]!, () => r1!.failed("late")], [ids[1]!, () => r2!.handedOff()]]
          : [[ids[1]!, () => r2!.handedOff()], [ids[0]!, () => r1!.failed("late")]];
      for (const [reported, report] of steps) {
        const before = snapshot(env, open.executionId);
        const otherId = reported === ids[0] ? ids[1]! : ids[0]!;
        report();
        report();
        const after = snapshot(env, open.executionId);
        assert.deepEqual(after.effects.attempts.find((row) => row.effectId === otherId), before.effects.attempts.find((row) => row.effectId === otherId));
        assert.deepEqual(after.effects.intents, before.effects.intents);
        assert.deepEqual(after.effects.bindings, before.effects.bindings);
        assert.deepEqual(after.pending, before.pending);
        assert.equal(after.effects.attempts.length, 2);
        assert.notEqual(after.effects.attempts.find((row) => row.effectId === reported)?.handoff, "pending");
      }
    });
  }

  test("two Executions reusing one proposal key (both ordinal 1) settle apart, also after cancellation", () => {
    const env = retaining();
    const a = openExchange(env, "report-a");
    const b = openExchange(env, "report-b");
    const [ea] = propose(env, a, ["shared"]);
    const [eb] = propose(env, b, ["shared"]);
    attempt(env, a, ea!);
    attempt(env, b, eb!);
    const [ra, rb] = env.spies.reports;
    accepted(env.kernel.cancelExecution(author, a.executionId));
    ra!.failed("late after cancellation");
    assert.equal(rowOf(env, a, ea!)?.handoff, "failed");
    assert.equal(rowOf(env, b, eb!)?.handoff, "pending");
    rb!.handedOff();
    assert.equal(rowOf(env, a, ea!)?.failure, "late after cancellation");
    assert.equal(rowOf(env, b, eb!)?.handoff, "handed_off");
    assert.equal(accepted(env.kernel.inspect(author, a.executionId)).state, "CANCELLED");
  });
});

describe("owner choice 01, decisions 7–9", () => {
  test("decision 7: complete is refused while any intent exists, whatever its attempt", () => {
    const states: [string, (env: EffectKernel, open: Open, id: string) => void][] = [
      ["undispatched", () => undefined],
      ["denied", (env, open, id) => attempt(env, open, id)],
      ["pending", (env, open, id) => attempt(env, open, id)],
      ["handed off", (env, open, id) => attempt(env, open, id)],
      ["failed", (env, open, id) => attempt(env, open, id)],
    ];
    for (const [name, act] of states) {
      const env = effectKernel({
        rules: name === "denied" ? [] : undefined,
        invoke: (_request, report) => {
          if (name === "handed off") report.handedOff();
          if (name === "failed") report.failed("x");
        },
      });
      const open = openExchange(env);
      const [e1] = propose(env, open, ["p0"]);
      act(env, open, e1!);
      const refusal = refused(submit(env, dispatchNext(env, open.executionId), { next: { step: "complete", result: { ok: true } } }));
      assert.equal(refusal.classification, "malformed_envelope", name);
      assert.match(refusal.reason, /completion_obligations_outstanding/, name);
    }
  });

  test("decision 7: an Execution without intents still completes in Effect mode", () => {
    const env = effectKernel();
    const open = openExchange(env);
    assert.equal(accepted(submit(env, open, { next: { step: "complete", result: { ok: true } } })).nextState, "COMPLETED");
  });

  test("decision 8: fail with earlier intents is accepted and keeps them; nothing is attempted after", () => {
    const env = effectKernel();
    const open = openExchange(env);
    const [e1] = propose(env, open, ["p0"]);
    accepted(submit(env, dispatchNext(env, open.executionId), { next: { step: "fail", error: { why: "x" } } }));
    assert.equal(effectsOf(env, open.executionId).intents.length, 1);
    assert.deepEqual(attempt(env, open, e1!), { attempted: false, reason: "execution_ended" });
    assert.equal(env.spies.checked.length, 0, "no contract check after the end");
    assert.deepEqual(env.effects.pendingEffects(), []);
  });

  test("decision 8: a late report after the end still lands on its row; no new attempt", () => {
    const env = effectKernel({ invoke: () => undefined });
    const open = openExchange(env);
    const [e1, e2] = propose(env, open, ["p0", "p1"]);
    attempt(env, open, e1!);
    accepted(env.kernel.cancelExecution(author, open.executionId));
    env.spies.reports[0]!.handedOff();
    assert.equal(rowOf(env, open, e1!)?.handoff, "handed_off");
    assert.deepEqual(attempt(env, open, e2!), { attempted: false, reason: "execution_ended" });
    assert.equal(env.spies.invoked.length, 1);
  });

  // K2.2b: owner choice B-01 decision 3 amends decision 9. The admission rows AD-3, AD-4A/B and AD-8 of
  // `admission-cases.json` carry the full family; this is the replaced test's own setting.
  test("decision 9, amended: an admission takes exactly one position and receipt; reports and duplicates take none", () => {
    const positions: number[] = [];
    for (const attemptFirst of [false, true]) {
      const env = effectKernel({ invoke: () => undefined });
      const open = openExchange(env);
      const [e1] = propose(env, open, ["p0"]);
      const receipts = accepted(env.kernel.inspect(author, open.executionId)).receipts;
      if (attemptFirst) {
        const answer = attempt(env, open, e1!);
        assert.ok(answer.attempted);
        assert.equal(answer.receipt.boundary, "effect_admission");
        assert.equal(answer.receipt.position, 4, "after creation 1, dispatch 2 and the Outcome 3");
        env.spies.reports[0]!.handedOff();
        assert.deepEqual(attempt(env, open, e1!), alreadyAttempted(env, open, e1!));
      }
      assert.deepEqual(accepted(env.kernel.inspect(author, open.executionId)).receipts, receipts, "the admission receipt is not one of the public receipts");
      positions.push(accepted(env.kernel.submitInput(author, { destination: open.executionId, requestKey: "next", kind: "application.note", payload: bytes({ n: 1 }) })).acceptancePosition);
    }
    assert.deepEqual(positions, [4, 5], "one position for the admission; none for the report or the duplicate");
  });
});
