// Run from the repository root at H or its review commit. Compile B's outcome.ts in memory.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { stripTypeScriptTypes } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { captureOutcome } from "../../../../../packages/kernel/src/outcome.ts";
import { bytes, effect, effectKernel, openExchange, submit, effectsOf } from "../../../../../packages/kernel/tests/effects-kit.ts";
import { accepted } from "../../../../../packages/kernel/tests/harness.ts";

const base = "b251dfeac82863c7dba640b1aa0d8fa955755630";
const source = "packages/kernel/src/outcome.ts";
const old = execFileSync("git", ["show", base + ":" + source], { encoding: "utf8" });
const now = readFileSync(source, "utf8");
const block = old.slice(old.indexOf("  // Effect mode's proposals join"), old.indexOf("    appendOwn(identityParts, packIdentity(effectParts));") + "    appendOwn(identityParts, packIdentity(effectParts));".length);
assert.ok(block.length > 500 && now.split(block).length === 2);
const js = stripTypeScriptTypes(old).replace(/from "(\.\/[^"]+)"/g, (_, spec) => "from " + JSON.stringify(new URL(spec, pathToFileURL(source)).href));
const before = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
const manifest = JSON.parse(readFileSync("packages/kernel/tests/admission-cases.json")).rows;
const capture = (fn, proposal) => {
  const result = fn({ executionId: "exec-ci", activationId: "act-ci", writerEpoch: 1,
    baseProgressRevision: 0, progress: bytes({ phase: "ci" }), next: { step: "continue" }, ...proposal },
    16, false, { limit: 256, overCapacity: null });
  assert.ok(result.outcome, JSON.stringify(result.issues));
  return result.outcome.identity;
};
const p = effect("p0"), q = effect("p1");
const vectors = {
  k1: {}, empty: { effects: [] }, one: { effects: [p] },
  three: { effects: [p, q, effect("p2", { operation: "archive_report", operationRevision: "7", input: bytes({ n: [1, 2, 3] }) })] },
  await: { effects: [p], next: { step: "await", wait: { dependencies: [{ effect: "p0" }] } } },
  emissions: { effects: [p], emissions: [{ emissionKey: "e1", value: bytes({ x: 1 }) }] },
};
for (const [name, vector] of Object.entries(vectors)) {
  const b = capture(before.captureOutcome, vector);
  assert.equal(capture(captureOutcome, vector), b);
  assert.equal("sha256=" + createHash("sha256").update(b).digest("hex"), manifest["CI-B." + name].observation);
}
const absent = Symbol("absent");
const values = [absent, "", ":", "0:", "present", "absent", "🪐", "a\0b"];
function variants(proposal) {
  return values.flatMap(a => values.map(r => ({
    ...proposal, ...(a === absent ? {} : { account: a }), ...(r === absent ? {} : { resourceVersion: r })
  })));
}
const identities = new Set();
for (const x of variants(p)) for (const y of variants(q)) {
  const id = capture(captureOutcome, { effects: [x, y] });
  assert.ok(!identities.has(id));
  identities.add(id);
}
console.log("B block and six vectors match, distinct two-Effect identities:", identities.size);
for (const coordinate of ["account", "resourceVersion"]) {
  const env = effectKernel();
  const open = openExchange(env);
  const explicit = { ...p, [coordinate]: undefined };
  assert.ok(Object.hasOwn(explicit, coordinate));
  const result = submit(env, open, { effects: [explicit] });
  if (!result.ok) { console.log(coordinate, result.error.classification); continue; }
  const replay = accepted(submit(env, open, { effects: [p] }));
  console.log(coordinate, "own undefined accepted, stored", effectsOf(env, open.executionId).intents[0][coordinate],
    "omission replays same receipt:", replay.replayed && replay.receipt === result.value.receipt);
}
