// Run with the requested Node from the repository root. All edits are in memory.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { types } from "node:util";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import * as pending from "./probe.mjs";

const base = "a710f9c7b8f61ed6b4af31a639f1cdadc0460f78";
const mode = process.argv[2] ?? "head";
const root = new URL("../../../../../", import.meta.url);
const src = new URL("packages/kernel/src/", root).href;
const hits = new Map();
const tracked = new Set();
const count = (key) => hits.set(key, (hits.get(key) ?? 0) + 1);
globalThis.reviewDescriptor = (obj, key) => {
  if (tracked.has(obj)) count(key);
  return Object.getOwnPropertyDescriptor(obj, key);
};
globalThis.reviewLength = (list) => {
  if (tracked.has(list)) count("length");
  return list.length;
};
const hook = registerHooks({
  load(url, context, next) {
    if (!url.startsWith(src)) return next(url, context);
    const result = next(url, context);
    let source = result.source.toString();
    if (mode === "base") {
      const path = fileURLToPath(url).slice(fileURLToPath(root).length);
      source = execFileSync("git", ["show", base + ":" + path], { encoding: "utf8" });
    }
    if (mode === "count" && url.endsWith("/host-input.ts")) {
      source = source.replace("= Object.getOwnPropertyDescriptor;", "= globalThis.reviewDescriptor;")
        .replaceAll("index < list.length", "index < globalThis.reviewLength(list)");
    }
    if (mode === "channel" && url.endsWith("/effect-mode.ts")) {
      const anchor = 'const copied = copyTargetEntry(caller, executionId);\n      if (!copied.ok) return err(mintRefusal("malformed_value"';
      assert.equal(source.split(anchor).length, 2);
      source = source.replace(anchor, anchor.replace("malformed_value", "unknown_destination"));
    }
    if (mode === "inspect-window" && url.endsWith("/coordinator.ts")) {
      const anchor = "return ok(record.inspection());";
      assert.equal(source.split(anchor).length, 2);
      source = source.replace(anchor, "void ({}).resultingEpoch; " + anchor);
    }
    if (mode === "window" && url.endsWith("/coordinator.ts")) {
      const anchor = "const copied = copyFailureEntry(caller, executionId, report);";
      assert.equal(source.split(anchor).length, 2);
      source = source.replace(anchor, anchor + "\n    if (copied.ok) void ({}).resultingEpoch;");
    }
    return { ...result, source };
  },
});
if (mode === "guard") {
  const tests = new URL("packages/kernel/tests/", root);
  const { buildZone, zoneFiles, checkEntryCopies, typeErrors } = await import(new URL("zone-analysis.ts", tests));
  const { FIXTURES, COORDINATOR } = await import(new URL("host-input-fixtures.ts", tests));
  const original = buildZone();
  const shadow = {
    id: "shadow", file: COORDINATOR,
    edit(source) {
      const start = source.indexOf("  inspect(caller: AuthenticatedCaller, executionId: string)");
      const target = source.indexOf("    const actor = copied.actor;", start);
      assert.ok(start > 0 && target > start);
      return 'import {copyTargetEntry as originalCopy} from "./host-input.ts";\n' +
        source.slice(0, target) + `    function copyTargetEntry(a: Parameters<typeof originalCopy>[0], id: string) {
      const snapshot = originalCopy(a, id);
      void a.namespace;
      return snapshot;
    }
` + source.slice(target);
    },
  };
  for (const { id, file, edit } of [...FIXTURES, shadow]) {
    const changed = edit(readFileSync(file, "utf8"));
    const zone = buildZone(zoneFiles(), new Map([[file, changed]]), original);
    console.log(id, checkEntryCopies(zone).map(r => r.rule), typeErrors(zone).length);
  }
} else if (mode === "channel") {
  const tests = new URL("packages/kernel/tests/", root);
  const { author, effectKernel, openExchange } = await import(new URL("effects-kit.ts", tests));
  const e = effectKernel();
  const { executionId } = openExchange(e);
  const bad = { ...author, get namespace() { throw Error("must not run"); } };
  console.log("mutated channel", e.facade.inspectEffects(bad, executionId).error.classification);
  await import(new URL("host-input-cases.test.ts", tests));
} else if (mode === "window" || mode === "inspect-window") {
  for (const file of ["review-11-probes", "recovery-ambient"]) {
    await import(new URL("packages/kernel/tests/" + file + ".test.ts", root));
  }
} else {
  const { effectKernel, openExchange, author, rule, bytes, envelope } =
    await import(new URL("packages/kernel/tests/effects-kit.ts", root));
  hook.deregister();
  const { kernel, driver, facade, ...rest } = effectKernel({ rules: [] });
  const allowed = rule("A", "allow");
  const inherited = Object.assign(Object.create({ accounts: ["other"] }), allowed);
  console.log("inherited", facade.addPolicyRule(inherited), facade.inspectPolicy("tenant-a"));
  const all = rule("B", "attenuate", "publish_report",
    { accounts: ["one", "two"], revisions: ["2"], consent: "required" });
  tracked.add(all);
  const change = facade.addPolicyRule(all);
  console.log("ordinary", change, Object.fromEntries(hits));
  assert.equal(change.accepted, true);
  if (mode === "count") {
    for (const list of [all.accounts, author.scopes]) {
      hits.clear();
      tracked.clear();
      tracked.add(list);
      if (list === all.accounts) facade.addPolicyRule(all);
      else kernel.visibleExecutions(author);
      console.log("length", list.length, "reads", hits.get("length"));
    }
    for (const depth of [0, 32]) {
      let chain = {};
      for (let i = 0; i < depth; i++) chain = Object.create(chain);
      for (const entry of ["withdrawEffect", "decideConsent"]) {
        hits.clear();
        tracked.clear();
        for (let obj = chain; obj !== Object.prototype; obj = Object.getPrototypeOf(obj)) tracked.add(obj);
        const answer = facade[entry](author, chain);
        console.log(entry, depth, answer.error.classification, Object.fromEntries(hits));
      }
    }
  }
  const env = { kernel, driver, facade, ...rest };
  const o = openExchange(env);
  const actor = { ...author, namespace: "A" };
  const req = { activationId: o.activationId, writerEpoch: o.writerEpoch };
  assert.ok(kernel.reportProtocolFailure(actor, o.executionId, { ...req, diagnostic: "hold" }).ok);
  driver.isSafeToReplace = () => {
    actor.namespace = "B";
    req.writerEpoch = 19;
    req.activationId = "other";
    return true;
  };
  const take = kernel.requestTakeover(actor, o.executionId, req);
  assert.ok(take.ok);
  const history = kernel.inspect(author, o.executionId).value.recoveryHistory;
  console.log("takeover", history.map(r => [r.transition, r.actorNamespace]),
    driver.seen.map(a => a.writerEpoch), driver.submissions[0] !== driver.submissions[1]);
  const bad = { ...author, namespace: 8 };
  const plain = { creationKey: "x", scope: "tenant-a", definitionRevision: "d", runtimeContractRevision: "r",
    progressCodec: "p", authorityContext: bytes({}), initialInput: { kind: "i", payload: bytes(null) } };
  for (const [entry, request] of [["createExecution", plain], ["submitInput",
    { destination: o.executionId, requestKey: "x", kind: "i", payload: bytes(null) }]]) {
    try { console.log(entry, kernel[entry](bad, request).error); }
    catch (e) { console.log(entry, e.name); }
  }
  const id = kernel.createExecution({ namespace: "n", scopes: ["a"] }, { ...plain, scope: "a" }).value.executionId;
  console.log("character", kernel.inspect({ namespace: "n", scopes: "admin" }, id).ok);
  const next = openExchange(env, "next");
  const who = { ...author };
  const outcome = { ...envelope(next), get executionId() { who.scopes = []; return next.executionId; } };
  console.log("envelope mutation", kernel.submitOutcome(who, outcome, next.grant).ok);
  if (mode === "head") {
    // The module's own namespace export remains uninitialized until the end of the probe.
    assert.throws(() => Object.getOwnPropertyDescriptor(pending, "namespace"), ReferenceError);
    assert.throws(() => kernel.inspect(pending, o.executionId), ReferenceError);
    const contained = facade.addPolicyRule(pending);
    assert.deepEqual(contained, { accepted: false, code: "unsupported_form", path: "" });
    console.log("exception", "inspect threw ReferenceError", contained);
    let traps = 0;
    const sandbox = new Proxy({ ...author }, {
      getOwnPropertyDescriptor(t,k) { traps++; return Reflect.getOwnPropertyDescriptor(t,k); },
    });
    const g = vm.runInContext("this", vm.createContext(sandbox));
    traps = 0;
    Reflect.getOwnPropertyDescriptor(g, "namespace");
    console.log("vm", types.isProxy(g), traps);
    traps = 0;
    console.log("vm inspect", kernel.inspect(g, o.executionId).ok, traps);
    traps = 0;
    const proto = new Proxy({}, new Proxy({}, { get() { traps++; throw Error("trap"); } }));
    console.log("all own", kernel.inspect(Object.setPrototypeOf({ ...author }, proto), o.executionId).ok, traps);
    const report = { activationId: o.activationId, writerEpoch: 2, diagnostic: proto };
    console.log("scalar", kernel.reportProtocolFailure(author, o.executionId, report).ok, traps);
  }
}

export const namespace = "initialized after the exceptional query";
