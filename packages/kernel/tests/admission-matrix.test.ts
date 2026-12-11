/**
 * K2.2b (design B-01 §4 as amended by owner choice B-01): the manifest rows of the ordering matrix (RV,
 * with the 25 ordered RV-PAIR cases) and the dispatch epochs (DE). Each row runs from `admission-
 * runs.ts`, and its observation is compared with `admission-cases.json`, which was committed before any
 * runner existed. The last test is this runner's executed-set guard. Each test is registered here, so the
 * test runner attributes it to this file.
 */

import { test } from "node:test";

import { ADMISSION_RUNS } from "./admission-runs.ts";
import { familyCases } from "./admission-family.ts";

for (const { name, run } of familyCases(ADMISSION_RUNS, ["RV-", "DE-"])) test(name, run);
