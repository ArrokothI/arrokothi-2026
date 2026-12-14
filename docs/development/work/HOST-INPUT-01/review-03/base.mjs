// CT-18. Run from the repository root with node docs/development/work/HOST-INPUT-01/review-03/base.mjs.
// Use the candidate's fixture builders and B's source blobs, without a second checkout.
import { registerHooks } from "node:module";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import assert from "node:assert/strict";

const tests = "packages/kernel/tests/";
const map = JSON.parse(readFileSync(tests + "host-input-map.json", "utf8"));
assert.equal(map.base, "a710f9c7b8f61ed6b4af31a639f1cdadc0460f78");
registerHooks({
  load(url, context, next) {
    const loaded = next(url, context);
    if (!url.startsWith("file:")) return loaded;
    const path = relative(process.cwd(), fileURLToPath(url));
    if (path === tests + "host-input-runs.ts") {
      // B has no such module. Only the unrelated C02-bytes-owned row needs it.
      const unused = 'import { copyInputEntry, parseCopiedBytes } from "../src/host-input.ts";';
      const text = loaded.source.toString();
      assert.equal(text.split(unused).length, 2);
      return { ...loaded, source: text.replace(unused, "") };
    }
    if (!path.startsWith("packages/kernel/src/")) return loaded;
    return { ...loaded, source: execFileSync("git", ["show", map.base + ":" + path]) };
  },
});
const { HOST_INPUT_RUNS } = await import(pathToFileURL(tests + "host-input-runs.ts"));
const { author, rule, effectKernel } = await import(pathToFileURL(tests + "effects-kit.ts"));
const { fixture, keyOf } = await import(pathToFileURL(tests + "admission-runs.ts"));
for (const entry of map.choice01) {
  if (entry.id === "CH01-namespace-recorded") {
    const first = fixture({});
    const second = fixture({});
    console.log(entry.id, first.env.facade.withdrawEffect({ ...author, namespace: 7 }, keyOf(first)).value,
      second.env.kernel.cancelExecution({ ...author, namespace: {} }, second.executionId).value);
  } else if (entry.id === "K22B-accounts-inherited") {
    const { facade } = effectKernel({ rules: [] });
    const allow = Object.assign(Object.create({ accounts: ["x"] }), rule("A", "allow"));
    console.log(entry.id, facade.addPolicyRule(allow), facade.inspectPolicy("tenant-a"));
  } else {
    assert.ok(entry.rows.length);
    for (const row of entry.rows) console.log(entry.id, row.id, HOST_INPUT_RUNS[row.id]());
  }
}
