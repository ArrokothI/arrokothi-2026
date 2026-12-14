// Independent first-answer search. A single open exchange, no claim of eligible plain twins.
import assert from "node:assert/strict";
import { author, openExchange, effectKernel } from "../../../../../packages/kernel/tests/effects-kit.ts";
import { ENTRY_TABLE } from "../../../../../packages/kernel/tests/host-input-entries.ts";

let foreign = 0;
let total = 0;
const trap = () => { foreign++; throw Error("host code ran"); };
const proxy = (target = {}) => new Proxy(target, new Proxy({}, { get: trap }));
const env = effectKernel({ clock: { now() { foreign++; return 0; } } });
const { kernel, facade } = env;
const { executionId } = openExchange(env);
const actor = { ...author, approveScopes: ["tenant-a"] };
const state = () => JSON.stringify([
  kernel.inspect(actor, executionId), kernel.visibleExecutions(actor), kernel.pendingTimers(),
  facade.inspectEffects(actor, executionId), facade.inspectPolicy("tenant-a"), facade.pendingEffects(),
  env.driver.seen.length, env.spies.checked.length, env.spies.invoked.length,
]);
const before = state();
for (const row of ENTRY_TABLE) {
  if (!row.copier || row.refusal === "none") continue;
  const receiver = row.surface === "facade" ? facade : kernel;
  const supplied = { approver: actor, caller: actor, envelope: proxy(), executionId, owner: env.owner };
  const args = row.parameters.map(({ name }) => supplied[name] ?? {});
  function check(i, value, shape, path, code = "unsupported_form", member = "") {
    const invoke = () => receiver[row.name](...args.with(i, value));
    const reason = "host input " + path + " " + shape + "; the Kernel accepts plain data only";
    if (row.refusal === "throw") assert.throws(invoke, { name: "TypeError", message: reason });
    else {
      const want = {
        result: { ok: false, error: { classification: "malformed_value", reason, position: 0, executionId: null } },
        timer: { result: "unknown", reason: "malformed timer key", timeoutEventId: null },
        attempt: { attempted: false, reason: "unknown_effect" },
        rule: { accepted: false, code, path: member },
      }[row.refusal];
      assert.deepEqual(invoke(), want, row.name + " " + reason);
    }
    assert.equal(foreign, 0);
    assert.equal(state(), before);
    total++;
  }
  for (const [i, { name, role }] of row.parameters.entries()) {
    if (role !== "host" || name === "executionId") continue;
    const key = {
      caller: "namespace", approver: "namespace", rule: "ruleId", options: "bound",
      key: "executionId", report: "activationId",
    }[name] ?? { createExecution: "creationKey", submitInput: "destination", decideConsent: "executionId" }[row.name] ?? "activationId";
    const path = name + "." + key;
    const revoked = Proxy.revocable({}, {});
    revoked.revoke();
    for (const v of [proxy(), proxy([]), proxy(() => {}), revoked.proxy]) check(i, v, "is a Proxy", name);
    for (const desc of [{ get: trap }, { set: trap }]) {
      check(i, Object.defineProperty({}, key, desc), "is an accessor", path, "accessor_member", key);
    }
    for (const desc of [{ get: trap }, { value: "n" }]) {
      const proto = Object.create(Object.defineProperty({}, key, desc));
      check(i, Object.create(proto), "is inherited", path, "unsupported_form", key);
    }
    check(i, Object.create(Object.create(proxy())), "has a Proxy prototype", name);
    if (name !== "caller" && name !== "approver") continue;
    for (const power of Object.keys(actor)) {
      if (power === "namespace" || (power === "approveScopes" && name !== "approver")) continue;
      const holder = name + "." + power;
      const hole = Object.setPrototypeOf(Array(1), Object.defineProperty({}, 0, { get: trap }));
      check(i, { ...actor, [power]: proxy([]) }, "is a Proxy", holder);
      check(i, { ...actor, [power]: Object.defineProperty([], 0, { get: trap }) }, "is an accessor", holder + "[0]");
      check(i, { ...actor, [power]: hole }, "is a list with a hole", holder + "[0]");
      check(i, { ...actor, [power]: { 0: "a", length: 1 } }, "is not a list of strings", holder);
    }
  }
}
console.log({ total, foreign });
