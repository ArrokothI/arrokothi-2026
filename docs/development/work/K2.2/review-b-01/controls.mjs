// Node 26.10.0, from the repository root. Only the existing in-process test facade is used.
import assert from "node:assert/strict";
import { author, effect, effectKernel, effectsOf, openExchange, submit, kitContract, dispatchNext, ALLOW_REPORT, rule } from "../../../../../packages/kernel/tests/effects-kit.ts";
import { accepted, recordingDriver } from "../../../../../packages/kernel/tests/harness.ts";
import { createTestEffectCoordinator } from "../../../../../packages/kernel/src/effect-mode.ts";

function setup(opts = {}) {
  const env = effectKernel(opts);
  const open = openExchange(env);
  accepted(submit(env, open, { effects: [effect("p")] }));
  const [key] = env.facade.pendingEffects();
  return { env, open, key, view: () => effectsOf(env, open.executionId) };
}
for (const end of ["cancel", "fail"]) {
  const { env, key, view } = setup();
  const { facade, kernel } = env;
  const admitted = env.effects.attemptEffect(key);
  assert.ok(admitted.attempted);
  const verify = () => accepted(facade.withdrawEffect(author, key));
  const live = verify();
  assert.equal(live.reason, "may_have_acted");
  assert.equal(live.receipt, admitted.receipt);
  if (end === "cancel") accepted(kernel.cancelExecution(author, key.executionId));
  else accepted(submit(env, dispatchNext(env, key.executionId), { next: { step: "fail", error: "failed" } }));
  const late = verify();
  const row = view().attempts[0];
  assert.equal(row.receipt, admitted.receipt);
  assert.equal(row.attemptId, admitted.attemptId);
  assert.equal(view().withdrawals.length, 0);
  assert.equal(env.spies.invoked.length, 1);
  console.log(end, { live: live.reason, late, originalReceiptReturned: late.receipt === row.receipt });
}

const approve = { ...author, approveScopes: ["tenant-a"] };
for (const kind of ["approve", "withdraw", "contrary"]) {
  const { env, key, view } = setup({ rules: [ALLOW_REPORT, rule("consent", "attenuate", "publish_report", { consent: "required" })] });
  const { facade } = env;
  const request = { ...key, contract: kitContract(env), decision: "approve" };
  let inner;
  const actor = { ...approve, get namespace() {
    assert.equal(inner, undefined);
    inner = accepted(kind === "approve" ? facade.withdrawEffect(author, key)
      : facade.decideConsent(approve, { ...request, decision: kind === "withdraw" ? "approve" : "deny" }));
    return approve.namespace;
  } };
  let outer;
  try {
    outer = accepted(kind === "withdraw" ? facade.withdrawEffect(actor, key) : facade.decideConsent(actor, request));
  } catch (e) { outer = e.message; }
  assert.ok(inner);
  console.log(kind, { inner: inner.consent?.decision ?? "withdrawn", outer,
    retained: [view().consents.length, view().withdrawals.length], calls: env.spies.invoked.length });
  if (kind === "withdraw") {
    const later = env.effects.attemptEffect(key);
    console.log("attempt after withdrawal call", later.attempted, later.receipt?.position, "adapter calls", env.spies.invoked.length);
  }
}

const { env, key } = setup();
for (const owner of [Object.freeze({ epoch: 1 }), effectKernel().owner, new Proxy(env.owner, {})]) {
  assert.equal(env.facade.attemptEffect(owner, key).reason, "stale_dispatcher");
}
assert.equal(env.spies.checked.length, 0);
assert.equal(env.spies.invoked.length, 0);
console.log("equal epoch, foreign owner, wrapped owner all refused before check");
for (const config of [{}, { admission: undefined }, { admission: {} }]) {
  const options = { driver: recordingDriver(), clock: { now: () => 0 } };
  try {
    createTestEffectCoordinator(options, { adapter: env.adapter, contracts: env.contracts, ...config });
    console.log("factory", config, "accepted");
  } catch (e) { console.log("factory", config, e.name); }
}
