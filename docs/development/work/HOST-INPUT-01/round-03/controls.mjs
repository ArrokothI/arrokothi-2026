// HOST-INPUT-01 round 3: the controls of claim-table rows whose checks are not in the schema test, so the
// registry case `host-input.claim-controls` cannot run them (the cases and reads tests import the
// operation-contract package or load their own Kernel instance). Each mode applies one edit in memory and
// runs one maintained test file in this process; the mode's named rows must fail. Run each mode in its own
// process from the repository root:
//   node docs/development/work/HOST-INPUT-01/round-03/controls.mjs MODE
// Modes: actor-order, rule-order, round1-copier. `control` runs the reads test unedited.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

const tests = pathToFileURL(process.cwd() + "/packages/kernel/tests/").href;
const NAMESPACE = '  lookup(state, holder, "namespace", root);\n  if (state.shape !== null) return null;\n  const namespace = state.value;\n  if (typeof namespace !== "string") {\n    fault(state, `${root}.namespace`, "not a string");\n    return null;\n  }\n';
const SCOPES = '  lookup(state, holder, "scopes", root);\n  if (state.shape !== null) return null;\n  const scopes = listOf(state, state.value, `${root}.scopes`);\n  if (scopes === null) return null;\n';
const OWN_KEYS = "    for (let index = 0; index < keys.length; index += 1) {\n      const key = readAt(keys, index);";
const modes = {
  // Members read scopes before namespace: C07-first-member must fail.
  "actor-order": { file: "src/host-input.ts", before: NAMESPACE + SCOPES, after: SCOPES + NAMESPACE, test: "host-input-cases.test.ts" },
  // Every unknown member is answered before any accessor: R01-rule-accessor-before-unknown must fail.
  "rule-order": {
    file: "src/host-input.ts",
    before: OWN_KEYS,
    after: '    for (const key of keys) if (typeof key === "string" && !isRuleMember(key)) return ruleRefusal("unknown_member", key);\n' + OWN_KEYS,
    test: "host-input-reads.test.ts",
  },
  // The round-1 copier (121c0bbc): the reads test must fail 8 of its 26 tests.
  "round1-copier": { file: "src/host-input.ts", replace: () => execFileSync("git", ["show", "121c0bbc:packages/kernel/src/host-input.ts"]).toString(), test: "host-input-reads.test.ts" },
  control: { file: null, test: "host-input-reads.test.ts" },
};
const mode = modes[process.argv[2]];
assert.ok(mode, "a mode");
let applied = 0;
registerHooks({
  load(url, context, next) {
    const result = next(url, context);
    if (mode.file === null || !new URL(url).pathname.endsWith("/packages/kernel/" + mode.file)) return result;
    applied++;
    if (mode.replace) return { ...result, source: mode.replace() };
    const text = result.source.toString();
    assert.equal(text.split(mode.before).length, 2, "the edit's anchor occurs once");
    return { ...result, source: text.replace(mode.before, () => mode.after) };
  },
});
await import(tests + mode.test);
process.on("exit", () => console.log(process.argv[2], "applied", applied));
