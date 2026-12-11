/**
 * K2.2b: one runner's tests over the committed case manifest (design B-01 §4, DB01-CHK-03). Each run in
 * `runs` whose ID has one of the runner's prefixes is a test that records `(id, observation)` and compares
 * it with the manifest row. The last test is the executed-set guard: it compares the recorded pairs with
 * the manifest rows of the runner's prefixes, so every row ran exactly once with its committed
 * observation and no row ran that the manifest lacks. It checks the set that ran, not array lengths.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { MANIFEST } from "./admission-runs.ts";

const byId = (left: readonly [string, string], right: readonly [string, string]): number => (left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : 0);

export function familyTests(runs: Readonly<Record<string, () => string>>, prefixes: readonly string[]): void {
  const mine = (id: string): boolean => prefixes.some((prefix) => id.startsWith(prefix));
  const ran: [string, string][] = [];
  for (const id of Object.keys(runs).filter(mine)) {
    test(id, () => {
      const observation = (runs[id] as () => string)();
      ran.push([id, observation]);
      assert.equal(observation, MANIFEST.rows[id]?.observation, `${id}: the committed observation`);
    });
  }
  test(`the executed set is exactly the manifest's ${prefixes.join(" ")} rows, each once, as committed`, () => {
    const expected = Object.entries(MANIFEST.rows)
      .filter(([id]) => mine(id))
      .map(([id, row]): [string, string] => [id, row.observation])
      .sort(byId);
    assert.ok(expected.length > 0, "the manifest has rows for these prefixes");
    assert.deepEqual([...ran].sort(byId), expected);
  });
}
