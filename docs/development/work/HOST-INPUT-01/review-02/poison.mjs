// Import immediately before sweep/preload.ts in count mode. Observe an installed
// descriptor without running it. The direct test call and the entry both reach each copier.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const descriptor = Object.getOwnPropertyDescriptor;
const key = "resultingEpoch";
assert.equal(descriptor(Object.prototype, key), undefined);
const totals = { copyRuleEntry: [0, 0], copyTakeoverEntry: [0, 0] };
globalThis.reviewWindow = (copier) => {
  const installed = descriptor(Object.prototype, key) !== undefined;
  totals[copier][Number(installed)]++;
};
registerHooks({
  load(url, context, next) {
    const result = next(url, context);
    if (!url.endsWith("/src/host-input.ts")) return result;
    let source = result.source.toString();
    for (const name of Object.keys(totals)) {
      const start = source.indexOf("export const " + name + " = ");
      const arrow = source.indexOf("=> {", start);
      assert.ok(start >= 0 && arrow > start);
      const offset = arrow + 4;
      source = source.slice(0, offset) + ' globalThis.reviewWindow("' + name + '");' + source.slice(offset);
    }
    return { ...result, source };
  },
});
process.on("exit", () => console.log("Copier calls [outside, inside]", totals));
