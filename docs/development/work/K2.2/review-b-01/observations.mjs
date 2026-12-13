// Each variant runs in a fresh process. No source file is written or copied.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const mode = process.argv[2];
if (!mode) {
  for (const variant of ["pairs", "copies", "admissionVersion", "reportVersion", "T3", "T4", "count", "stale", "mint", "append"]) {
    execFileSync(process.execPath, ["--no-warnings", fileURLToPath(import.meta.url), variant], { stdio: "inherit" });
  }
  process.exit(0);
}
const edits = {
  copies: ["coordinator", 'reason: "already_attempted" as const, attemptId: admitted.attemptId, receipt: admitted.receipt',
    'reason: "already_attempted" as const, attemptId: admitted.attemptId, receipt: PrimordialObjectFreeze({ ...admitted.receipt })'],
  admissionVersion: ["state", "record.version = plan.basis + 1;\n    appendOwn(record.actionAttempts, row);",
    "appendOwn(record.actionAttempts, row);"],
  reportVersion: ["state", "record.version = plan.basis + 1;\n    row.handoff = handoff;", "row.handoff = handoff;"],
  T3: ["admission", "if (failsAttenuation(rule, request))", 'if (rule.ruleId !== "T3" && failsAttenuation(rule, request))'],
  T4: ["admission", "if (failsAttenuation(rule, request))", 'if (rule.ruleId !== "T4" && failsAttenuation(rule, request))'],
  count: ["state", "appendAllOwn(intents, stored.intents);", "globalThis.visits++; appendAllOwn(intents, stored.intents);"],
  stale: ["coordinator", "dispatchEpoch: this.#state.dispatch.epoch,", "dispatchEpoch: this.#state.dispatch.epoch - 1,"],
  mint: ["effect-dispatch", 'PrimordialObjectFreeze({ boundary: "effect_admission" as const,',
    '(globalThis.failOnce(), PrimordialObjectFreeze)({ boundary: "effect_admission" as const,'],
  append: ["state", "appendOwn(record.actionAttempts, row);", "globalThis.failOnce(); appendOwn(record.actionAttempts, row);"],
};
let applied = 0;
if (edits[mode]) {
  const [file, needle, change] = edits[mode];
  registerHooks({ load(url, context, next) {
    if (!url.endsWith("/packages/kernel/src/" + file + ".ts")) return next(url, context);
    const source = readFileSync(new URL(url), "utf8");
    assert.equal(source.split(needle).length, 2);
    applied++;
    return { shortCircuit: true, format: "module", source: stripTypeScriptTypes(source.replace(needle, change)) };
  } });
}
const root = "../../../../../packages/kernel/tests/";
const { author, effect, effectKernel, effectsOf, openExchange, submit, dispatchNext, bytes } = await import(root + "effects-kit.ts");
const { accepted } = await import(root + "harness.ts");
assert.equal(applied, mode === "pairs" ? 0 : 1);
if (["pairs", "copies", "admissionVersion", "reportVersion"].includes(mode)) {
  const { MANIFEST, ADMISSION_RUNS, observe } = await import(root + "admission-runs.ts");
  const controls = ["REVOKE", "REGRANT", "WITHDRAW", "APPROVE", "CLAIM"];
  const pairs = controls.flatMap(a => controls.map(b => "RV-PAIR." + a + "." + b));
  for (const registry of [MANIFEST.rows, ADMISSION_RUNS]) {
    assert.deepEqual(Object.keys(registry).filter(k => k.startsWith("RV-PAIR.")).sort(), pairs.slice().sort());
  }
  const admitted = [];
  for (const id of pairs) {
    const result = observe(id);
    assert.equal(result, MANIFEST.rows[id].observation);
    if (result.startsWith("ans=attempted:")) admitted.push(id);
  }
  const controlFails = observe("AD-3") !== MANIFEST.rows["AD-3"].observation;
  assert.equal(controlFails, mode === "copies");
  console.log(mode, "25/25 matched, AD-3 detected copy:", controlFails, "admitted:", admitted);
} else if (mode === "T3" || mode === "T4") {
  const { MANIFEST, observe } = await import(root + "admission-runs.ts");
  const id = "PG-ATT-INCOMP." + (mode === "T3" ? "c" : "a");
  const result = observe(id);
  assert.notEqual(result, MANIFEST.rows[id].observation);
  console.log("ignoring", mode, "changes", id, "to", result);
} else {
  for (const n of mode === "count" ? [0, 16, 64] : [0]) {
    const env = effectKernel();
    let open = openExchange(env);
    const id = open.executionId;
    accepted(submit(env, open, { effects: [effect("p")] }));
    const [key] = env.facade.pendingEffects();
    for (let i = 0; i < n; i++) {
      open = dispatchNext(env, id);
      accepted(submit(env, open));
    }
    globalThis.visits = 0;
    globalThis.failOnce = () => { globalThis.failOnce = () => {}; throw Error("review fault"); };
    const attempt = () => env.effects.attemptEffect(key);
    if (mode === "count") {
      assert.ok(attempt().attempted);
      console.log("extra empty Outcomes", n, "intent-collection visits", globalThis.visits);
    } else {
      assert.throws(attempt, mode === "stale" ? /plan refused/ : /review fault/);
      assert.equal(effectsOf(env, id).attempts.length, 0);
      assert.equal(env.spies.invoked.length, 0);
      const pos = accepted(env.kernel.submitInput(author, { destination: id, requestKey: "next", kind: "probe", payload: bytes(null) })).acceptancePosition;
      assert.equal(pos, 4);
      console.log(mode, "no row, no invocation, next position", pos);
    }
  }
}
