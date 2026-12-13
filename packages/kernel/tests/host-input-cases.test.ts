/**
 * HOST-INPUT-01 (design 01 §8.1-§8.7): the rows of `host-input-cases.json`, committed before any runner
 * existed. Each row runs from `host-input-runs.ts` and its observation is compared with the committed
 * text; the last test is the executed-set guard, so every row ran exactly once and no row ran that the
 * manifest lacks.
 */

import { test } from "node:test";

import { familyCases } from "./admission-family.ts";
import { HOST_INPUT_CASES, HOST_INPUT_PREFIXES, HOST_INPUT_RUNS } from "./host-input-runs.ts";

for (const { name, run } of familyCases(HOST_INPUT_RUNS, HOST_INPUT_PREFIXES, HOST_INPUT_CASES.rows)) test(name, run);
