/**
 * K2.2b (design B-01 §4 as amended by owner choice B-01): the manifest rows of consent (CS) and
 * withdrawal (WD). Each row runs from `admission-runs.ts`, and its observation is compared with
 * `admission-cases.json`, which was committed before any runner existed. The last test is this runner's
 * executed-set guard.
 */

import { ADMISSION_RUNS } from "./admission-runs.ts";
import { familyTests } from "./admission-family.ts";

familyTests(ADMISSION_RUNS, ["CS-", "WD-"]);
