/**
 * HOST-INPUT-01: the entry table against the runtime surface, by reflection (design 01 §8.4).
 *
 * `Reflect.ownKeys` of `ExecutionCoordinator.prototype` (the constructor excluded, symbol keys included)
 * and of the Effect-mode facade must equal the table's names, in both directions, so a new public entry
 * cannot escape `checkEntryCopies`. Arity comes from the source declarations (R2b in `zone-analysis.ts`),
 * not from `.length`, because `sweep/preload.ts` wraps methods in rest functions.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { ExecutionCoordinator } from "../src/index.ts";
import * as hostInput from "../src/host-input.ts";
import { createTestEffectCoordinator } from "../src/effect-mode.ts";
import { ENTRY_TABLE } from "./host-input-entries.ts";
import { recordingDriver } from "./harness.ts";

const keysOf = (holder: object): string[] => Reflect.ownKeys(holder).map((key) => (typeof key === "symbol" ? key.toString() : key));

test("the table numbers the 22 entries once each, 13 coordinator methods then 9 facade members", () => {
  assert.deepEqual(ENTRY_TABLE.map((row) => row.number), Array.from({ length: 22 }, (_, index) => index + 1));
  assert.equal(ENTRY_TABLE.filter((row) => row.surface === "coordinator").length, 13);
  assert.equal(ENTRY_TABLE.filter((row) => row.surface === "facade").length, 9);
});

test("ExecutionCoordinator.prototype's own keys are exactly the table's coordinator entries", () => {
  const own = keysOf(ExecutionCoordinator.prototype).filter((key) => key !== "constructor").sort();
  assert.deepEqual(own, ENTRY_TABLE.filter((row) => row.surface === "coordinator").map((row) => row.name).sort());
});

test("the facade's own keys are exactly the table's facade entries", () => {
  const { effects } = createTestEffectCoordinator(
    { driver: recordingDriver() },
    { adapter: { invoke: () => ({ outcome: "handed_off" as const }) }, contracts: { check: () => ({ verdict: "conforms" as const }) } } as never,
  );
  assert.deepEqual(keysOf(effects).sort(), ENTRY_TABLE.filter((row) => row.surface === "facade").map((row) => row.name).sort());
});

test("each copier the table names is exported by host-input.ts, and each copied parameter is a host parameter of its row", () => {
  for (const row of ENTRY_TABLE) {
    if (row.copier === null) {
      assert.deepEqual(row.copied, [], `${row.name} copies nothing`);
      assert.equal(row.parameters.some((parameter) => parameter.role === "host"), false, `${row.name} has no host input`);
      continue;
    }
    assert.equal(typeof (hostInput as Record<string, unknown>)[row.copier], "function", `${row.copier} is exported`);
    const hosts = row.parameters.filter((parameter) => parameter.role === "host").map((parameter) => parameter.name);
    assert.deepEqual(row.copied, hosts, `${row.name}: the copier takes every host parameter, in order`);
  }
});
