// Exercise only the two named DB01-CHK-04 tests with extra reads injected in memory.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";

if (!process.env.K22B_REVIEW_READS_CHILD) {
  for (const [pattern, test] of [["^U: every unusable", "contract-admission"], ["DB01-CHK-04: a port", "effects-dispatch"]]) {
    const output = execFileSync(process.execPath, [
      "--no-warnings", "--import", import.meta.url, "--test", "--test-reporter=tap",
      "--test-name-pattern=" + pattern, "packages/kernel/tests/" + test + ".test.ts",
    ], { encoding: "utf8", env: { ...process.env, K22B_REVIEW_READS_CHILD: "1" } });
    assert.match(output, /# pass 1\b/);
    if (test === "contract-admission") assert.match(output, /REVIEW observed caught getter: the contract accessor ran/);
    else {
      assert.match(output, /REVIEW check reread, different: true/);
      assert.match(output, /REVIEW invoke reread, different: true/);
    }
    console.log(output.split("\n").filter(line => /REVIEW.*(true|ran)|# pass |# fail /.test(line)).join("\n"));
  }
} else {
  const changes = {
    "operation-port.ts": [
      ["const member = ownData(answer, \"contract\");", `// An ordinary pre-read runs the candidate's throwing getter inside readContractAnswer's catch.
      try { void (answer as any).contract; } catch (error) {
        console.log("REVIEW observed caught getter:", (error as Error).message);
        throw error;
      }
      const member = ownData(answer, "contract");`],
    ],
    "coordinator.ts": [
      ["answer = PrimordialReflectApply(mode.check,", `console.log("REVIEW check reread, different:", mode.contracts.check !== mode.check);
      answer = PrimordialReflectApply(mode.check,`],
      ["PrimordialReflectApply(mode.invoke,", `console.log("REVIEW invoke reread, different:", mode.adapter.invoke !== mode.invoke);
      PrimordialReflectApply(mode.invoke,`],
    ],
  };
  registerHooks({ load(url, context, next) {
    const file = url.split("/").at(-1);
    if (!url.includes("/packages/kernel/src/") || !Object.hasOwn(changes, file)) return next(url, context);
    let source = readFileSync(new URL(url), "utf8");
    for (const [oldText, newText] of changes[file]) {
      assert.equal(source.split(oldText).length, 2);
      source = source.replace(oldText, newText);
    }
    return { shortCircuit: true, format: "module", source: stripTypeScriptTypes(source) };
  } });
}
