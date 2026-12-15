/**
 * K2.2b: one runner's cases over the committed case manifest (design B-01 §4, DB01-CHK-03). Each run in
 * `runs` whose ID has one of the runner's prefixes is a case that records `(id, observation)` and compares
 * it with the manifest row. The last case is the executed-set guard: it compares the recorded pairs with
 * the manifest rows of the runner's prefixes, so every row ran exactly once with its committed
 * observation and no row ran that the manifest lacks. It checks the set that ran, not array lengths.
 *
 * This module registers no test. Each runner file calls `test(name, run)` for every case itself, so the
 * test runner, and the verify tool's catalog, attribute each test to its runner file.
 */

import assert from "node:assert/strict";

import { MANIFEST } from "./admission-runs.ts";

const byId = (left: readonly [string, string], right: readonly [string, string]): number => (left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : 0);

export interface FamilyCase {
  readonly name: string;
  readonly run: () => void;
}

/** `rows` defaults to `admission-cases.json`; HOST-INPUT-01's runner passes `host-input-cases.json`'s. */
export function familyCases(
  runs: Readonly<Record<string, () => string>>,
  prefixes: readonly string[],
  rows: Readonly<Record<string, { readonly observation: string }>> = MANIFEST.rows,
): readonly FamilyCase[] {
  const mine = (id: string): boolean => prefixes.some((prefix) => id.startsWith(prefix));
  const ran: [string, string][] = [];
  const cases: FamilyCase[] = [];
  for (const id of Object.keys(runs).filter(mine)) {
    cases.push({
      name: id,
      run: () => {
        const observation = (runs[id] as () => string)();
        ran.push([id, observation]);
        assert.equal(observation, rows[id]?.observation, `${id}: the committed observation`);
      },
    });
  }
  cases.push({
    name: `the executed set is exactly the manifest's ${prefixes.join(" ")} rows, each once, as committed`,
    run: () => {
      const expected = Object.entries(rows)
        .filter(([id]) => mine(id))
        .map(([id, row]): [string, string] => [id, row.observation])
        .sort(byId);
      assert.ok(expected.length > 0, "the manifest has rows for these prefixes");
      assert.deepEqual([...ran].sort(byId), expected);
    },
  });
  return cases;
}
