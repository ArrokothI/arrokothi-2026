/**
 * K2.2b: runs the named manifest rows once and prints `{ id: observation }`. `admission-ablation.test.ts`
 * runs this file in the unchanged tree and inside a copy of the Kernel with one mechanism removed; it is
 * a plain script, not a test file.
 */
import { observe } from "./admission-runs.ts";

const observed: Record<string, string> = {};
for (const id of process.argv.slice(2)) observed[id] = observe(id);
process.stdout.write(`${JSON.stringify(observed)}\n`);
