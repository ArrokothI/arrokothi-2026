# HOST-INPUT-01 · Independent review 04

- **Product:** Antigravity
- **Model:** Gemini 4 Neon
- **Effort:** Extra High (XHigh)
- **Date / Environment:** 2026-12-14 (America/New_York), Darwin arm64, Node `v26.10.0` (`~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node`), Python `3.14.6` (`/opt/homebrew/bin/python3`)
- **Role / Scope:** Combined facts pass and independent checklist review under [owner choice 07](owner-choice-07.md) decisions 4–6. Fixed checklist only; no new search was started, no subagents were used, and no agent transcripts or `~/.claude/projects` files were read.

**ACCEPT** for H4 `3297b686f5934d0d52e46e30e2b2072c9f77ae4d` (payload C4 `09bab95d2b3e3b005b0f9fab2b17f876113c062e`).
Record `ACCEPTED` for H4 in [007](../../007-work-packets.md) during owner/cleanup transcription; this review branch modifies only `docs/development/work/HOST-INPUT-01/review-04.md`.

All six checklist items **PASS**. Production code under `packages/kernel/src` is unchanged apart from comments; `package.json`, `package-lock.json` and `packages/*/package.json` are unchanged; HI-R03-01's frozen byte-wrapper check is restored and verified by `bytes`, `bytes-c2`, the unmodified control, and `HI-FR-01`; every cited line of HI-R03-02 through HI-R03-08 is resolved at C4 or recorded as a limit superseding sealed records; CI run `49410160195` passed 24/24 checks at C4 with the packet spec; and local typecheck and schema tests pass at C4 under Node `v26.10.0`. No blocking findings, no escalations, and no new P3 wording findings within the fixed checklist.

## Identity and pins

Review branch `antigravity/host-input-01-review-04` is branched from H4 `3297b686f5934d0d52e46e30e2b2072c9f77ae4d` on `claude/host-input-01`. Governing records read first: [owner choice 07](owner-choice-07.md), [review 03](review-03.md), [implementation report 04](implementation-04.md), and [006](../../006-development-process.md) (verdict rules).

| Pin | Commit / Identity |
|---|---|
| Release base B | `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` |
| Previous payload C3 (`PREV_C`) | `41c7a3955b8a02f76470aa3e6521e9dda9878bd8` |
| Previous reviewed H3 | `fe83d42ecc65f9c3d1e5ba1cc005b61f36397527` |
| Review 03 and brief 04 | `02a6f6a6707b295ce14c90ad11454251f6df1521` |
| Owner choice 07 (`OWNER`) | `ee263ced82161ef288089981402057df1028b4d7` |
| Design 04 and `HI-FR-01` registration | `f16c7bd13536c39c34794e14382f7357cb09a762` |
| Payload C4 (`NEW_C`) | `09bab95d2b3e3b005b0f9fab2b17f876113c062e` |
| Reviewed candidate H4 (`NEW_H`) | `3297b686f5934d0d52e46e30e2b2072c9f77ae4d` |
| Verification spec (`SPEC`) | `docs/development/work/HOST-INPUT-01/verification.json` (SHA-256 `6c35c1d32a787af8a19276174eb82806e1619d0629b1d2ddcca17a6220656079`) |
| Packet verify CI run (`RUN`) | [49410160195](https://github.com/ArrokothI/arrokothi/actions/runs/49410160195), job `152082946884`, artifact `packet-verify-09bab95d2b3e3b005b0f9fab2b17f876113c062e` (`verify.json` SHA-256 `9828b4b2aa6d40b38cfebeb32f077d2205bb01120457e70c9d9669d670f9e5fa`) |

Note on round-4 implementer provenance: [implementation report 04](implementation-04.md) (lines 21–22) discloses that while owner choice 07 named Astra 6.3, the implementer's Codex desktop session identified as GPT-6. This review is conducted in a fresh Antigravity session by an independent model family (Gemini 4 Neon, XHigh) under owner choice 07 decision 6; provenance is noted factually and does not affect the checklist verdict.

## Checklist results

| # | Item | Result |
|---|---|---|
| 1 | Ancestry and scope (`OWNER` ancestor of `NEW_H`; `NEW_C..NEW_H` changes only `REPORT` and `007`) | **PASS** |
| 2 | Production unchanged apart from comments (`PREV_C..NEW_C -- packages/kernel/src`); package manifests and lockfile unchanged | **PASS** |
| 3 | HI-R03-01 (`bytes`, `bytes-c2`, unmodified control, and `HI-FR-01` under `host-input.claim-controls` at `NEW_C`) | **PASS** |
| 4 | HI-R03-02 to HI-R03-08 (every line cited by review 03 resolved at `NEW_C` or recorded as a limit) | **PASS** |
| 5 | CI run `49410160195` succeeded with `REVISION = NEW_C` and `SPEC = SPEC` | **PASS** |
| 6 | Local tests at `NEW_C` (`npm run typecheck` and `host-input-schema.test.ts` under Node `v26.10.0`) | **PASS** |

---

### 1. Ancestry and scope — **PASS**

**Commands and output:**

```text
$ git merge-base --is-ancestor ee263ced82161ef288089981402057df1028b4d7 3297b686f5934d0d52e46e30e2b2072c9f77ae4d && echo "OWNER is ancestor of NEW_H: YES"
$ git merge-base --is-ancestor 09bab95d2b3e3b005b0f9fab2b17f876113c062e 3297b686f5934d0d52e46e30e2b2072c9f77ae4d && echo "NEW_C is ancestor of NEW_H: YES"
$ git merge-base --is-ancestor 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 09bab95d2b3e3b005b0f9fab2b17f876113c062e && echo "PREV_C is ancestor of NEW_C: YES"
$ git log --oneline 41c7a3955b8a02f76470aa3e6521e9dda9878bd8..3297b686f5934d0d52e46e30e2b2072c9f77ae4d
$ git diff --name-status 09bab95d2b3e3b005b0f9fab2b17f876113c062e..3297b686f5934d0d52e46e30e2b2072c9f77ae4d
```

Output (exit 0):

```text
OWNER is ancestor of NEW_H: YES
NEW_C is ancestor of NEW_H: YES
PREV_C is ancestor of NEW_C: YES
3297b686 (HEAD -> claude/host-input-01, origin/claude/host-input-01) HOST-INPUT-01: implementation report 04 and WAITING_FOR_REVIEW at C4 09bab95d
09bab95d HOST-INPUT-01: finish the dispatch history and link the envelope limit to the entry evidence
79338cb7 HOST-INPUT-01: restore the byte wrapper assertion and bound the host entry evidence
f16c7bd1 HOST-INPUT-01: register the expected mutable byte wrapper failure before restoring the assertion
ee263ced HOST-INPUT-01: owner choice 07 (stop and redesign after review 03: final cleanup round by Astra 6.3; checklist review 04 by Gemini 4 Neon)
02a6f6a6 (origin/codex/host-input-01-review-03, codex/host-input-01-review-03) HOST-INPUT-01 review 03: request changes at fe83d42e and hold for owner decision
fe83d42e HOST-INPUT-01: implementation report 03 and the 007 row for C3 41c7a395 (WAITING_FOR_REVIEW)
M	docs/development/007-work-packets.md
A	docs/development/work/HOST-INPUT-01/implementation-04.md
```

Confirmed `git diff 09bab95d2b3e3b005b0f9fab2b17f876113c062e 3297b686f5934d0d52e46e30e2b2072c9f77ae4d -- docs/development/007-work-packets.md` updates only the `HOST-INPUT-01` ledger row (appending the round-4 `WAITING_FOR_REVIEW` entry).

---

### 2. Production unchanged apart from comments — **PASS**

**Commands and output:**

```text
$ git diff --stat 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 09bab95d2b3e3b005b0f9fab2b17f876113c062e -- packages/kernel/src
 packages/kernel/src/admission.ts       | 14 +++----
 packages/kernel/src/coordinator.ts     | 72 +++++++++++++---------------------
 packages/kernel/src/effect-dispatch.ts |  2 +-
 packages/kernel/src/effect-mode.ts     |  2 +-
 packages/kernel/src/envelope.ts        | 62 ++++++++---------------------
 packages/kernel/src/host-input.ts      | 26 ++++++------
 packages/kernel/src/own-array.ts       | 20 ++++------
 7 files changed, 71 insertions(+), 127 deletions(-)
```

Line-level automated check over `git diff -U0 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 09bab95d2b3e3b005b0f9fab2b17f876113c062e -- packages/kernel/src` plus full manual inspection of all 369 lines of `git diff -U3 ... -- packages/kernel/src`:

```text
$ python3 -c '<check every +/- line in git diff -U0 PREV_C NEW_C -- packages/kernel/src starts with //, /*, *, */, or is blank>'
Changed non-comment/non-blank lines: 0
```

Manual inspection confirmed every hunk in all seven files stays strictly inside existing `/** ... */` or `//` comment blocks with no added or removed comment delimiters and zero executable code changes.

Package manifests and lockfile check (exit 0, empty output for both `PREV_C..NEW_C` and `PREV_C..NEW_H`):

```text
$ git diff 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 09bab95d2b3e3b005b0f9fab2b17f876113c062e -- package.json package-lock.json 'packages/*/package.json'
(empty, exit 0)
$ git diff 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 3297b686f5934d0d52e46e30e2b2072c9f77ae4d -- package.json package-lock.json 'packages/*/package.json'
(empty, exit 0)
```

---

### 3. HI-R03-01 — **PASS**

All checks below ran on a clean detached checkout of `NEW_C` (`09bab95d2b3e3b005b0f9fab2b17f876113c062e`) under Node `v26.10.0`.

1. **Probe mode `bytes`** (fails 35/36 on the frozen byte-wrapper check; exit 1):

```text
$ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-03/probe.mjs bytes
...
availability keys [ 'definitionRevisions', 'runtimeContractRevisions', 'progressCodecs' ] wrapper frozen false
...
✔ copy schemas: the table's copiers and COPY_SCHEMAS name the same copiers and parameters (0.091666ms)
✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds (0.970583ms)
ℹ tests 36
ℹ suites 0
ℹ pass 35
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

✖ failing tests:
test at packages/kernel/tests/host-input-schema.test.ts:492:1
✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds (0.970583ms)
  AssertionError [ERR_ASSERTION]: a copied byte wrapper is frozen
  false !== true
      at treeOfCopy (.../packages/kernel/tests/host-input-schema.test.ts:486:32)
```

2. **Probe mode `bytes-c2`** (fails 35/36 on C2's frozen-record check; exit 1):

```text
$ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-03/probe.mjs bytes-c2
...
✔ copy schemas: the table's copiers and COPY_SCHEMAS name the same copiers and parameters (0.129125ms)
✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree (0.549584ms)
ℹ tests 36
ℹ suites 0
ℹ pass 35
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

✖ failing tests:
test at packages/kernel/tests/host-input-schema.test.ts:433:1
✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree (0.549584ms)
  AssertionError [ERR_ASSERTION]: a copied record is frozen
      at treeOfCopy (.../packages/kernel/tests/host-input-schema.test.ts:429:10)
```

3. **Control (unmodified run, no mode edit)**: `docs/development/work/HOST-INPUT-01/review-03/probe.mjs` has no built-in control mode (`edits[undefined]` is undefined when invoked without a mode argument), so the unmodified control is `packages/kernel/tests/host-input-schema.test.ts` run directly with no edit (exit 0, 36/36 pass; also see item 6):

```text
$ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --test --experimental-strip-types packages/kernel/tests/host-input-schema.test.ts
ℹ tests 36
ℹ suites 0
ℹ pass 36
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

4. **Mutation `HI-FR-01` under `host-input.claim-controls`** in `tests/fixtures/packet-tools/mutations.json`:
   Verified locally at `NEW_C` under Node `v26.10.0` using `scripts/packet_tools.py` (`target_control`, `run_targets`, `target_outcome` on `NEW_C` Git blobs):

```text
$ PATH=/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:/usr/bin:/bin /opt/homebrew/bin/python3 -B <scratch>/run_hi_fr_01.py
{
  "node_version": "v26.10.0",
  "case": "host-input.claim-controls",
  "mutant_name": "HI-FR-01 mutable byte wrapper",
  "mutant_id": "mutation-885934a81e66292edb8db061a722ff505dce9e8fcde09d224cc95155eac85ba2",
  "id_matches_content_key": true,
  "control_valid": true,
  "control_leaves": 36,
  "reach_counts": {
    "packages/kernel/src/host-input.ts:11977": 942
  },
  "reached": true,
  "mutated_exit": 1,
  "outcome": {
    "status": "killed",
    "killed_by": [
      {
        "target": "packages/kernel/tests/host-input-schema.test.ts > copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds",
        "site": {
          "kind": "assert.equal",
          "module": "packages/kernel/tests/host-input-schema.test.ts",
          "anchor": {
            "line": 486,
            "column": 25,
            "expression": "assert.equal"
          },
          "invocation": {
            "file": "packages/kernel/tests/host-input-schema.test.ts",
            "fullName": "copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds"
          }
        }
      }
    ],
    "failures": 1
  }
}
```

Also corroborated in CI run `49410160195` (`verify.json`): `host-input.claim-controls` passed control and killed 20/20 mutants (including `HI-FR-01`), and `host-input.wrong-channel` passed control and killed 17/17 mutants.

---

### 4. HI-R03-02 to HI-R03-08 — **PASS**

Every line cited by [review 03](review-03.md) was checked directly at `NEW_C` (`09bab95d2b3e3b005b0f9fab2b17f876113c062e`) against [implementation report 04](implementation-04.md) lines 54–69 and the underlying code and tests. Paths under `src/` and `tests/` are relative to `packages/kernel/`. H3 line numbers are review 03's citations.

| Finding | Review 03 cited lines (H3) | Report 04 map | Status at `NEW_C` | Verification |
|---|---|---|---|---|
| **HI-R03-02** | `src/envelope.ts:4–6, 237–248, 282–297` | Line 56 | **RESOLVED** | C4 `src/envelope.ts:1–10, 226–240, 260–285` now separates Runtime `observeOwn`, trusted config/Driver/port `hostMember`, and entry-copied host requests/dispatch options/actor powers; states dispatch refuses a `bound` getter without invoking it and refuses inherited `bound`/powers on a custom prototype (matches `tests/host-members.test.ts:235` and `tests/dispatch.test.ts:1623–1648`). |
| **HI-R03-02** | `src/coordinator.ts:295–296`, `src/effect-dispatch.ts:302` | Line 56 | **RESOLVED** | C4 `src/coordinator.ts:290–298` assigns actor powers to the entry copy (limiting `hostMember` to configuration limits and `isSafeToReplace`); C4 `src/effect-dispatch.ts:302` states the entry copy requires own data for a supplied `approveScopes`. |
| **HI-R03-02** | `src/own-array.ts:14–16, 54–56`, `src/coordinator.ts:270–271, 1482–1490`, `tests/dispatch.test.ts:722–737` | Line 57 | **RESOLVED** | C4 `src/own-array.ts:14–16, 52–56`, `src/coordinator.ts:270–271, 1470–1476`, and `tests/dispatch.test.ts:720–745` (plus `844–855`) distinguish the historical `options.bound` getter witnesses from HOST-INPUT-01's refusal and note that the plain twins install pollution before entry with an own data `bound`. |
| **HI-R03-02** | `src/coordinator.ts:1434` | Line 57 | **RESOLVED** | C4 `src/coordinator.ts:1430–1431` removes "an array owns none" and states "An array can supply an own data bound too." |
| **HI-R03-02** | `src/admission.ts:7–9, 158–164` | Line 58 | **RESOLVED** | C4 `src/admission.ts:7–8, 157–160` attributes host snapshotting to `copyRuleEntry` in the facade, validation to `readPolicyRule`, and explicitly qualifies Proxy prototypes: a Proxy prototype fails only if lookup for a missing own member reaches it, and a rule owning every declared member needs no such lookup. |
| **HI-R03-03** | `002:825–828`, `src/effect-mode.ts:136` | Line 59 | **RESOLVED** | C4 `002:826–831` and `src/effect-mode.ts:136` replace "not plain data" with "A key whose copy refuses" / "Only a copy refusal answers here", state that a scalar marker inside a copied key reaches the owner check (`stale_dispatcher`), and cite `C07-stale-proxy-key`, `C07-stale-plain-key`, and `review-03/probe.mjs` `examples`. |
| **HI-R03-03** | `002:1021–1022` | Line 59 | **RESOLVED** | C4 `002:1030–1032` includes `key` in result paths (`caller`, `approver`, `request`, `report`, `options` or `key`) and gives withdrawal's `key.effectId` example. |
| **HI-R03-04** | `002:1062–1064`, `tests/host-input-schema.test.ts:8–10, 305, 402, 430–432`, CT-03/04/07 | Line 60 | **RESOLVED** | C4 `002:1021–1025, 1084–1086, 1095–1097` and `tests/host-input-schema.test.ts:8–12, 287–288, 384–385, 414–417` distinguish the ten rule-list content cases (`copy: false`, checking `invalid_list` and path at the facade without direct copier refusal comparison) and scope dense Proxy-prototype list twins to actor lists (`PG-SHAPE.revisions-proxy` cited; `dense` surviving 110/110 recorded as a limit in report 04 line 60, superseding sealed design 03 CT-03/04/07). |
| **HI-R03-05** | CT-05, `tests/host-input-schema.test.ts:429, 448–454` | Line 61 | **RESOLVED** | C4 `002:1004–1011, 1097–1098`, `tests/host-input-schema.test.ts:12–13, 412–413`, and report 04 line 61 identify marker construction in `scalarMember` (`src/host-input.ts:410–413`) and `host-marker.ts` as the code path, record the limit that `C07-diagnostic-proxy` alone cannot distinguish a marker from `undefined` (`marker` survives 110/110), and separate `C02-payload-proxy` and `C02-authority-proxy` from the weaker twin checks. |
| **HI-R03-05** | CT-08, `002:1068–1069`, `tests/host-input-schema.test.ts:334–337, 411`, `src/coordinator.ts:1698–1701` | Line 62 | **RESOLVED** | C4 `002:1091–1094`, `tests/host-input-schema.test.ts:9, 316`, and report 04 line 62 restrict dynamic evidence to own getters and Proxy-prototype traps, cite the immediate refusal return preceding `observeOwn` (verified at C4 `src/coordinator.ts:1682–1685`), and record the `descriptor` limit (40 `emissions` descriptor queries while 36/36 pass). |
| **HI-R03-06** | `src/host-input.ts:881–885`, `002:1070–1075`, `tests/host-input-schema.test.ts:495–501` | Line 63 | **RESOLVED** | C4 `src/host-input.ts:878–881`, `002:1099–1102`, `tests/host-input-schema.test.ts:13–14, 480`, and report 04 line 63 bound record tree comparisons to enumerable own string keys (omitting hidden keys and symbols; `hidden` survival recorded in report 04 line 63) and state that parameter names and order are compared against the entry table. |
| **HI-R03-06** | `002:1074–1075`, CT-09, `tests/host-input-schema.test.ts:12–14` (and `99–100`) | Line 64 | **RESOLVED** | C4 `002:1087–1088, 1103–1107`, `tests/host-input-schema.test.ts:6–7, 82`, and report 04 line 64 state that `Required` checks method presence only (not counter increments or member lookups) and enumerate the actual `host-input.claim-controls` sample (two Driver calls, two envelope getters, no injected `deliver`, clock, contract, or adapter call). |
| **HI-R03-07** | CT-15, `002:445–455`, report 03:60–65, 87, `tests/sweep/preload.ts:50, 87–152` | Line 65 | **RESOLVED** | C4 `002:444–456` and report 04 line 65 (superseding sealed report 03 and CT-15) match `tests/sweep/preload.ts:50, 87–152`: scope method-only traces to host-input cases and schema, list `new ExecutionCoordinator`, `index.isTerminal`, and `envelope.acceptIdentityText` in ingress, note reads opens no windows, and distinguish opening a window from running inside a surrounding window. |
| **HI-R03-08** | `002:1025–1029`, `mental-model/concepts/values.md:390` | Line 66 | **RESOLVED** | C4 `002:1037–1041` and `mental-model/concepts/values.md:387–399` note that the two scalar-only entries are outside the generated refusal set, cite `C03-remove-scope-proxy` (`invalid_text` at `scope`), `C03-inspect-scope-proxy` (`RangeError`), and `tests/ingress.test.ts:962–979` (`null` compared with unknown destination -> `unknown_destination`, position 0, no Execution ID). |
| **HI-R03-08** | `002:348–350, 893–895, 1001–1002`, `017:133`, `src/coordinator.ts:1695–1697, 3122, 3168` | Line 67 | **RESOLVED** | C4 `002:346–349, 896–898, 1008–1011, 1043–1048`, `017:133` (L-59), and `src/coordinator.ts:1679–1681, 3106, 3151` map attribution/powers/ownership to `TK-HOLD-NS`, `TK-REQ-MUT`, `OUT-ID-SCOPES`, `OUT-NS-LATE-GETTER`, `OUT-NS-LATE-CLOCK`, `ATTR-LATE` (verified in `tests/host-input-runs.ts:541–569`), late-read controls `MF-1a/b/c/e` (verified in `tests/host-input-fixtures.ts`), and `C02-bytes-owned`. |
| **HI-R03-08** | Design 03:57, report 03:73, 79, 171–174 | Line 68 | **RESOLVED** | Sealed records superseded by report 04 line 68 and `002:1074`: `HI-WC` suffixes corrected to `01–10, 12–14, 16, 18, 21, 22` (verified against `mutations.json`), `MF-1d` and `MF-9a` identified as clean positive fixtures, and the six injected review-02 edits distinguished from `control` and `rule`. |
| **HI-R03-08** | CT-18, report 02:207 | Line 69 | **RESOLVED** | Report 04 line 69 treats unavailable `base01/run.mjs` as historical and points to [review-03/base.mjs](review-03/base.mjs) with B's Kernel blobs (14 inventory IDs; `row` and `path` controls). |

---

### 5. CI — **PASS**

Read once with `gh run view 49410160195` (no polling, no re-run) and verified `REVISION` and `SPEC` in the uploaded artifact `packet-verify-09bab95d2b3e3b005b0f9fab2b17f876113c062e`.

**Commands and output:**

```text
$ gh run view 49410160195
✓ claude/host-input-01 Packet verify · 49410160195
Triggered via workflow_dispatch about 3 hours ago

JOBS
✓ verify in 3h8m6s (ID 152082946884)

ARTIFACTS
packet-verify-09bab95d2b3e3b005b0f9fab2b17f876113c062e
```

Downloaded artifact inspection (`run.txt` and `summary.json` / `verify.json`):

```text
revision=09bab95d2b3e3b005b0f9fab2b17f876113c062e
spec=docs/development/work/HOST-INPUT-01/verification.json
head=09bab95d2b3e3b005b0f9fab2b17f876113c062e
node=v26.10.0 npm=11.19.1 python=Python 3.13.18
runner=Linux x86_64 cpus=4
started=2026-12-14T22:35:20Z
finished=2026-12-15T01:43:02Z
exit=0
```

`verify.json` reports `result: "checks_passed"`, 24/24 checks passed (`typecheck`, `repository-tests` 5,996/5,996 with 0 fail/cancelled/skipped/todo, `host-input-tests` 1,058/1,058, `host-input-map` 5/5, `kernel-sweeps`, `race-search`, `tool-tests` 777/777, `adoption` `mappings_complete`, `registered-mutants` `selected_cases_passed` including `host-input.claim-controls` 20/20 killed with `HI-FR-01` and `host-input.wrong-channel` 17/17 killed, `refusal-mutants`, `value-cost-mutants`, `builder-docs`, `area-gate`).

---

### 6. Local tests at `NEW_C` — **PASS**

Run on clean detached checkout `09bab95d2b3e3b005b0f9fab2b17f876113c062e` under Node `v26.10.0`.

**Commands and output:**

```text
$ PATH=/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:/usr/bin:/bin /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/npm run typecheck

> arrokothi-agent-kernel@0.8.1 typecheck
> tsc --noEmit -p tsconfig.json
(exit 0)
```

```text
$ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --test --experimental-strip-types packages/kernel/tests/host-input-schema.test.ts
ℹ tests 36
ℹ suites 0
ℹ pass 36
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 179.567042
(exit 0)
```

## Findings (`HI-R04-NN`)

None. No production, check, regression, or CI defect was found (no `ESCALATE: bounded GPT-6 check`), and no new P3 wording finding arose within the fixed checklist.

Recorded limits carried forward from [implementation report 04](implementation-04.md), [002](../../002-implemented-kernel-baseline.md#host-inputs-host-input-01), and [017](../../017-known-limitations.md) (including L-09, L-11, L-58 through L-61, one ordinary state per owner choice 05, and the documented `dense`, `marker`, `descriptor`, and `hidden` observation bounds) remain accepted under [owner choice 07](owner-choice-07.md) decisions 1 and 5.

## Verdict

Under [owner choice 07](owner-choice-07.md) decisions 3–6 and [006](../../006-development-process.md):
- HI-R03-01 is resolved and pinned by `HI-FR-01` and the restored byte-wrapper freeze assertion;
- HI-R03-02 through HI-R03-08 are resolved at `NEW_C` (`09bab95d2b3e3b005b0f9fab2b17f876113c062e`);
- Production behavior is unchanged since C3, CI run `49410160195` passed 24/24 checks at C4 with `SPEC`, and local checks pass at C4 under Node `v26.10.0`.

Verdict bound to H4 `3297b686f5934d0d52e46e30e2b2072c9f77ae4d` (payload C4 `09bab95d2b3e3b005b0f9fab2b17f876113c062e`). Leave [007](../../007-work-packets.md) transcription and final cleanup to owner choice 07 decision 6 (`009` Prompt C).

ACCEPT
