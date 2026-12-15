// From the repository root, run node docs/development/work/HOST-INPUT-01/review-03/probe.mjs MODE.
// One process per mode. All substitutions are in memory. The tests keep their original assertions.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

const mode = process.argv[2];
const schema = "packages/kernel/tests/host-input-schema.test.ts";
const copier = "packages/kernel/src/host-input.ts";
const byteWrapper = "PrimordialObjectFreeze({ copied: PrimordialObjectFreeze(copied) })";
const available = "{ definitionRevisions, runtimeContractRevisions, progressCodecs }";
const map = "docs/development/work/HOST-INPUT-01/host-input-map.test.ts";
const ruleList = "if (!isHolder(value) || isProxyValue(value) || !PrimordialArrayIsArray(value)) return null;";
const caller = "const copied = copyCallerEntry(caller);\n    if (!copied.ok) return err(";
const edits = {
  descriptor: ["packages/kernel/src/coordinator.ts", caller,
    caller.replace("return err(", 'return (globalThis.observed += Number(!!Object.getOwnPropertyDescriptor(envelope, "emissions")), err)(')],
  dense: [copier, ruleList, ruleList + "\n  if (isProxyValue(PrimordialGetPrototypeOf(value))) return null;"],
  marker: [copier, "return scalar(state.value);", "return isProxyValue(state.value) ? undefined : scalar(state.value);"],
  hidden: [copier, available, 'Object.defineProperty(' + available + ', "extraNested", { value: scalarMember(state, availableHolder, "extraNested", "request.available") })'],
  bytes: [copier, byteWrapper, "({ copied: PrimordialObjectFreeze(copied) })"],
  row: [map, "const git =", 'map.choice01[0].rows[0].id += "-typo"; const git ='],
  path: [map, "const git =", 'delete map.files["packages/kernel/tests/host-input-schema.test.ts"]; const git ='],
};
if (mode === "examples") {
  await examples();
} else {
  await runEdit();
}

async function runEdit() {
  const [file, before, after] = edits[mode === "bytes-c2" ? "bytes" : mode];
  let applied = 0;
  globalThis.observed = 0;
  registerHooks({
    load(url, context, next) {
      const loaded = next(url, context);
      if (mode === "bytes-c2" && url.endsWith("/" + schema)) {
        return { ...loaded, source: execFileSync("git", ["show", "49617b6ac59df1e27068969a49dbf1feb5d4c309:" + schema]) };
      }
      if (!url.endsWith("/" + file)) return loaded;
      const text = loaded.source.toString();
      assert.equal(text.split(before).length, 2, before);
      applied++;
      return { ...loaded, source: text.replace(before, () => after) };
    },
  });
  await import(pathToFileURL(file === map ? map : schema));
  if (mode === "marker" || mode === "dense") await import(pathToFileURL("packages/kernel/tests/host-input-cases.test.ts"));
  assert.equal(applied, 1);
  if (["marker", "dense", "hidden", "bytes"].includes(mode)) await examples();
  if (mode === "descriptor") process.on("exit", () => console.log("emissions descriptors found", globalThis.observed));
}

async function examples() {
  const { effectKernel, author, rule } = await import(pathToFileURL("packages/kernel/tests/effects-kit.ts"));
  const { copyAttemptEntry, copyDispatchEntry, copyRuleEntry, copyRecoveryEntry } = await import(pathToFileURL(copier));
  const { facade, kernel, owner } = effectKernel({ rules: [] });
  let calls = 0;
  const proto = new Proxy({}, new Proxy({}, { get() { calls++; throw Error("trap"); } }));
  const lists = { accounts: Object.setPrototypeOf(["one"], proto), revisions: Object.setPrototypeOf(["2"], proto) };
  const dense = rule("dense", "attenuate", "publish_report", { ...lists, consent: "required" });
  console.log("dense policy lists", facade.addPolicyRule(dense), { calls });
  const bad = { ...dense, accounts: new Proxy(["one"], {}) };
  const snapshot = copyRuleEntry(bad);
  console.log("bad accounts", snapshot.ok, snapshot.given?.accounts, facade.addPolicyRule(bad));
  const key = { executionId: proto, effectId: "missing" };
  console.log("scalar Proxy", copyAttemptEntry(key).given?.executionId);
  const recovery = copyRecoveryEntry(author, "E", { activationId: "a", available: { progressCodecs: new TextEncoder().encode("null") } });
  console.log("availability keys", Reflect.ownKeys(recovery.given.available), "wrapper frozen", Object.isFrozen(recovery.given.available.progressCodecs));
  if (mode !== "examples") return;
  const inherited = Object.assign(Object.create({ approveScopes: ["tenant-a"] }), author);
  console.log("inherited approval", facade.decideConsent(inherited, {}).error);
  console.log("array options", copyDispatchEntry(author, "E", Object.assign([], { bound: 1 })).given);
  const access = { get effectId() { calls++; throw Error("getter"); } };
  console.log("withdrawal path", facade.withdrawEffect(author, access).error, { calls });
  console.log("absent input", kernel.submitInput(author, null).error);
  // Same fence distinction as C07-stale-proxy-key / C07-stale-plain-key, isolating the wording in 002.
  facade.claimDispatch();
  console.log("stale, holder vs scalar", facade.attemptEffect(owner, proto), facade.attemptEffect(owner, key), { calls });
}
