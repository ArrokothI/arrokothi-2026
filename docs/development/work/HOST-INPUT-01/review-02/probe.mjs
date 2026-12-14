// Run each mode in a separate process from the repository root. All edits are in memory.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const tests = new URL("../../../../../packages/kernel/tests/", import.meta.url);
const mode = process.argv[2];

if (mode === "rule") {
  const { effectKernel, rule } = await import(new URL("effects-kit.ts", tests));
  let traps = 0;
  const prototype = new Proxy({}, new Proxy({}, { get() { traps++; throw Error("trap"); } }));
  for (const omit of [false, true]) {
    const { facade } = effectKernel({ rules: [] });
    const input = rule("r", "attenuate", "publish_report", { accounts: ["one"], revisions: ["2"], consent: "required" });
    if (omit) delete input.consent;
    const answer = facade.addPolicyRule(Object.setPrototypeOf(input, prototype));
    console.log({ omit, answer, version: facade.inspectPolicy("tenant-a").version, traps });
  }
} else {
  const edits = {
    driver: ["coordinator.ts", "copyTakeoverEntry(caller, executionId, request);",
      "this.#driver.isSafeToReplace?.(this.#state.find(this.#state.executionIds()[0]!)!.activation!.activation)"],
    emissions: ["coordinator.ts", "copyCallerEntry(caller);", 'observeOwn(envelope, "emissions")'],
    executionId: ["coordinator.ts", "copyCallerEntry(caller);", 'observeOwn(envelope, "executionId")'],
    owner: ["effect-mode.ts", "if (!copied.ok) return UNKNOWN_EFFECT_ANSWER;",
      "if (!copied.ok) return (globalThis.reviewEpochs.push(access.claim(coordinator).epoch), UNKNOWN_EFFECT_ANSWER);"],
    accounts: ["host-input.ts", 'ruleMemberSchema("accounts", "list")', 'ruleMemberSchema("accounts", "scalar")'],
    revisions: ["host-input.ts", 'ruleMemberSchema("revisions", "list")', 'ruleMemberSchema("revisions", "scalar")'],
  };
  const edit = edits[mode];
  assert.ok(mode === "control" || edit);
  globalThis.reviewCalls = 0;
  globalThis.reviewEpochs = [];
  let applied = 0;
  function replaceOnce(text, before, after) {
    assert.equal(text.split(before).length, 2, before);
    return text.replace(before, after);
  }
  registerHooks({
    load(url, context, next) {
      const result = next(url, context);
      if (edit && url.endsWith("/src/" + edit[0])) {
        let [, before, after] = edit;
        if (edit[0] === "coordinator.ts") {
          const refusal = 'err(this.#refusal("malformed_value", copied.reason, null))';
          const start = before + "\n    if (!copied.ok) return ";
          before = start + refusal;
          after = start + "(" + after + ", " + refusal + ")";
        }
        applied++;
        return { ...result, source: replaceOnce(result.source.toString(), before, after) };
      }
      if (url.endsWith("/tests/host-input-schema.test.ts")) {
        // Independent observations only. Keep all assertions and the world's counters intact.
        let source = replaceOnce(result.source.toString(), "const driver = recordingDriver();",
          'const driver = recordingDriver(); const check = driver.isSafeToReplace; driver.isSafeToReplace = function(...args) { globalThis.reviewCalls++; return check.apply(this, args); };');
        source = replaceOnce(source, "const cases = casesOf(schema);",
          'const cases = casesOf(schema); if (row.name === "addPolicyRule") console.log("rule cases", cases.length, cases.filter(c => /^(accounts|revisions):/.test(c.label)).map(c => c.label));');
        return { ...result, source };
      }
      return result;
    },
  });
  await import(new URL("host-input-schema.test.ts", tests));
  assert.equal(applied, mode === "control" ? 0 : 1);
  process.on("exit", () => console.log("Driver checks", globalThis.reviewCalls, "extra dispatch claims", globalThis.reviewEpochs));
}
