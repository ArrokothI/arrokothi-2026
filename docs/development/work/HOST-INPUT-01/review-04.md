# HOST-INPUT-01 · Independent review 04

- **Product:** Antigravity
- **Model:** Gemini 4 Neon
- **Effort:** XHigh
- **Verdict:** **ACCEPT** for H4 `3297b686f5934d0d52e46e30e2b2072c9f77ae4d` (`Record ACCEPTED`)

Combined facts pass and independent review run as a fixed checklist under
[owner choice 07](owner-choice-07.md) (decisions 4–6). All six checklist items pass.
Production source changes between C3 and C4 are comment lines only, the mutable
byte-wrapper regression (`HI-R03-01`) fails both probe modes and the registered
`HI-FR-01` control, every line cited by [review 03](review-03.md) in `HI-R03-02`
through `HI-R03-08` is resolved against code/tests or recorded as a limit, CI run
`49410160195` succeeded for C4 and the packet spec, and local typecheck and schema
tests pass under Node v26.10.0. No new findings (`HI-R04-NN`) and no escalation.

## Identity and scope

- **Session:** Independent review-04 session on 2026-12-14 (New York), Darwin arm64,
  local Node `v26.10.0` (`/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node`),
  full local Git history, and `gh` access to GitHub Actions run `49410160195`.
- **Independence and limits:** No subagents, no additional clones or worktrees, no
  candidate edits, no third-party additions, and no agent transcripts or `~/.claude/projects`
  read. No new search beyond the fixed checklist was started (owner choice 07 decision 4).
- **Review branch:** `antigravity/host-input-01-review-04-v2`, branched from H4
  `3297b686f5934d0d52e46e30e2b2072c9f77ae4d`. (`antigravity/host-input-01-review-04`
  already existed locally and on `origin` at `e30421782c97cc3072b005ed72f6439f2d1b6248`;
  per owner instruction, that published branch was left untouched and its `review-04.md`
  was not read.)
- **Governing records:** [owner choice 07](owner-choice-07.md), [review 03](review-03.md),
  [implementation report 04](implementation-04.md), [006](../../006-development-process.md),
  and [008](../../008-implementation-report.md).

| Pin | Commit |
|---|---|
| Release base B | `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` |
| Previous payload C3 | `41c7a3955b8a02f76470aa3e6521e9dda9878bd8` |
| Previous head H3 | `fe83d42ecc65f9c3d1e5ba1cc005b61f36397527` |
| Review 03 and brief 04 | `02a6f6a6707b295ce14c90ad11454251f6df1521` |
| Owner choice 07 | `ee263ced82161ef288089981402057df1028b4d7` |
| Payload C4 (`NEW_C`) | `09bab95d2b3e3b005b0f9fab2b17f876113c062e` |
| Reviewed H4 (`NEW_H`) | `3297b686f5934d0d52e46e30e2b2072c9f77ae4d` |

## Fixed checklist

### 1. Ancestry and scope — **PASS**

- **Ancestry (`OWNER` is an ancestor of `NEW_H`):**
  ```text
  $ git merge-base --is-ancestor ee263ced82161ef288089981402057df1028b4d7 3297b686f5934d0d52e46e30e2b2072c9f77ae4d && echo "ANCESTOR: YES" || echo "ANCESTOR: NO"
  ANCESTOR: YES
  ```
- **Administrative scope (`NEW_C..NEW_H` changes only `REPORT` and `007`):**
  ```text
  $ git diff --name-status 09bab95d2b3e3b005b0f9fab2b17f876113c062e 3297b686f5934d0d52e46e30e2b2072c9f77ae4d
  M	docs/development/007-work-packets.md
  A	docs/development/work/HOST-INPUT-01/implementation-04.md
  ```

### 2. Production unchanged apart from comments — **PASS**

- **Every changed line in `packages/kernel/src` between C3 and C4 is a comment or blank line:**
  ```text
  $ python3 -c '
  import subprocess
  diff = subprocess.check_output(["git", "diff", "-U0", "41c7a3955b8a02f76470aa3e6521e9dda9878bd8", "09bab95d2b3e3b005b0f9fab2b17f876113c062e", "--", "packages/kernel/src"], text=True)
  bad = []
  total = 0
  cur = None
  for line in diff.splitlines():
      if line.startswith("+++ b/"):
          cur = line[6:]
          continue
      if line.startswith(("---", "+++", "@@", "diff ", "index ")):
          continue
      if line.startswith(("+", "-")):
          total += 1
          body = line[1:].strip()
          if body == "" or body.startswith(("//", "/*", "*", "*/")):
              continue
          bad.append((cur, line))
  print(f"Total changed lines in packages/kernel/src: {total}")
  print(f"Non-comment/non-blank lines: {len(bad)}")
  '
  Total changed lines in packages/kernel/src: 198
  Non-comment/non-blank lines: 0
  ```
  Line-by-line inspection of the full unified diff (`git diff 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 09bab95d2b3e3b005b0f9fab2b17f876113c062e -- packages/kernel/src`, 7 files: `admission.ts`, `coordinator.ts`, `effect-dispatch.ts`, `effect-mode.ts`, `envelope.ts`, `host-input.ts`, `own-array.ts`) confirmed every hunk remains strictly inside existing `/** ... */` JSDoc blocks or `//` comments with no executable token added, removed, or uncommented.
- **Package manifests and lockfile unchanged:**
  ```text
  $ git diff --name-status 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 09bab95d2b3e3b005b0f9fab2b17f876113c062e -- package.json package-lock.json 'packages/*/package.json'
  (empty output; exit 0)
  ```

### 3. HI-R03-01 — **PASS**

Tree equivalence confirmed before running the probes and schema test:
```text
$ git diff --stat 09bab95d2b3e3b005b0f9fab2b17f876113c062e HEAD -- packages tests scripts tsconfig.json package.json package-lock.json docs/development/work/HOST-INPUT-01/review-03 docs/development/work/HOST-INPUT-01/verification.json
(empty output; exit 0)
```
All code, tests, scripts, fixtures, probes, and spec files matched `NEW_C` byte-for-byte.

- **Probe mode `bytes` fails only the member-tree check (35/36):**
  ```text
  $ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-03/probe.mjs bytes
  (exit 1)
  ...
  availability keys [ 'definitionRevisions', 'runtimeContractRevisions', 'progressCodecs' ] wrapper frozen false
  ...
  ✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds (0.949042ms)
  ℹ tests 36
  ℹ suites 0
  ℹ pass 35
  ℹ fail 1
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  AssertionError [ERR_ASSERTION]: a copied byte wrapper is frozen
  false !== true
      at treeOfCopy (.../packages/kernel/tests/host-input-schema.test.ts:486:32)
  ```
- **Probe mode `bytes-c2` fails only C2's record-freeze check (35/36):**
  ```text
  $ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-03/probe.mjs bytes-c2
  (exit 1)
  ...
  ✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree (0.955875ms)
  ℹ tests 36
  ℹ suites 0
  ℹ pass 35
  ℹ fail 1
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  AssertionError [ERR_ASSERTION]: a copied record is frozen
      at treeOfCopy (.../packages/kernel/tests/host-input-schema.test.ts:429:10)
  ```
- **Control (unmodified tests) passes 36/36:**
  ```text
  $ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --test --experimental-strip-types packages/kernel/tests/host-input-schema.test.ts
  (exit 0)
  ℹ tests 36
  ℹ suites 0
  ℹ pass 36
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ```
  Note: invoking `docs/development/work/HOST-INPUT-01/review-03/probe.mjs` with no argument throws `TypeError: undefined is not iterable` at `review-03/probe.mjs:33:33` (exit 1) because the sealed review-03 probe defines no no-mode branch. The unmodified `host-input-schema.test.ts` run above and `packet_tools.target_control` below both establish the 36/36 passing control.
- **Registered mutation `HI-FR-01` under `host-input.claim-controls` fails its target test at `NEW_C`:**
  Executed directly against `NEW_C` (`09bab95d2b3e3b005b0f9fab2b17f876113c062e`) Git blobs via `scripts/packet_tools.py` (`target_control`, `run_targets`, `target_outcome`) under Node `v26.10.0`:
  ```text
  $ python3 -B .../scratch/check_hifr01.py
  (exit 0)
  {
    "revision": "09bab95d2b3e3b005b0f9fab2b17f876113c062e",
    "node_version_check": "v26.10.0",
    "case": "host-input.claim-controls",
    "mutant": "HI-FR-01 mutable byte wrapper",
    "mutant_id": "mutation-885934a81e66292edb8db061a722ff505dce9e8fcde09d224cc95155eac85ba2",
    "control_valid": true,
    "control_leaves": 36,
    "control_passed": 36,
    "reach_counts": { "packages/kernel/src/host-input.ts:11977": 942 },
    "reached": true,
    "mutant_exit": 1,
    "outcome": {
      "status": "killed",
      "killed_by": [
        {
          "target": "packages/kernel/tests/host-input-schema.test.ts > copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds",
          "site": {
            "kind": "assert.equal",
            "module": "packages/kernel/tests/host-input-schema.test.ts",
            "anchor": { "line": 486, "column": 25, "expression": "assert.equal" },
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

### 4. HI-R03-02 to HI-R03-08 — **PASS**

Verified against the full `C3..C4` diff, `git show 09bab95d:...` of every cited file, `tests/fixtures/packet-tools/mutations.json`, `packages/kernel/tests/host-input-fixtures.ts`, `packages/kernel/tests/sweep/preload.ts`, and `git grep` confirming all 22 cited test IDs exist at `NEW_C` (17 `host-input.wrong-channel` mutants and 20 `host-input.claim-controls` mutants). Paths under `src/` and `tests/` are relative to `packages/kernel/`. Line numbers in the first column are H3 lines cited by [review 03](review-03.md), mapped to [implementation report 04](implementation-04.md) lines 54–69.

| Finding & cited H3 lines | Report 04 map | Status | Verification at C4 (`09bab95d`) |
|---|---|---|---|
| **HI-R03-02** · `src/envelope.ts:4–6, 237–248, 282–297`, `src/coordinator.ts:295–296`, `src/effect-dispatch.ts:302` | Report 04 line 56 | **Resolved** | `envelope.ts` module header, `observeOwn` JSDoc, and `hostMember` JSDoc separate Runtime Outcome `observeOwn`, trusted config/Driver/clock/port `hostMember`, and `host-input.ts` entry copy; `observeOwn` states dispatch refuses a `bound` getter without invoking it and refuses inherited `bound`; `hostMember` states actor powers follow `host-input.ts` and an inherited power on a custom prototype is a copy refusal. `coordinator.ts` and `effect-dispatch.ts` match (`approveScopes` requires own data). Verified against `tests/host-members.test.ts:235` and `tests/dispatch.test.ts:1623–1648`. |
| **HI-R03-02** · `src/own-array.ts:14–16, 54–56`, `src/coordinator.ts:270–271, 1434, 1482–1490`, `tests/dispatch.test.ts:722–737` | Report 04 line 57 | **Resolved** | All four files mark the `bound`-getter installation as the historical witness (now refused by the entry copy) and state that the plain twins (`K11-R6-STATE-02`, `K11-R7-STATE-03`) install pollution before entry and pass an own data `bound`. `coordinator.ts` states an array can supply an own data `bound`. |
| **HI-R03-02** · `src/admission.ts:7–9, 158–164` | Report 04 line 58 | **Resolved** | Module header assigns host snapshotting to `copyRuleEntry` and validation to `readPolicyRule`. `readPolicyRule` JSDoc states `copyRuleEntry` handles form/own-key errors first, inherited declared members fail at that member, a Proxy prototype fails only if lookup for a missing own member reaches it, an all-own rule needs no such lookup, and list content is checked in `readPolicyRule`. |
| **HI-R03-03** · `002:825–828, 1021–1022`, `src/effect-mode.ts:136` | Report 04 line 59 | **Resolved** | `effect-mode.ts` and `002` (`attemptEffect`, in order) state only a key whose copy refuses answers `unknown_effect` before the owner check, while a scalar marker in a copied key reaches step 2 (`stale_dispatcher`); `002` links `C07-stale-proxy-key`, `C07-stale-plain-key`, and `review-03/probe.mjs`. `002` (`Channels`) includes `key` in result paths and cites withdrawal reporting `key.effectId`. |
| **HI-R03-04** · `002:1062–1064`, `tests/host-input-schema.test.ts:8–10, 305, 402, 430–432`, CT-03/04/07 | Report 04 line 60 | **Resolved** | `002` (`Host inputs` and `Evidence`), `host-input-schema.test.ts` (header + inline comments at rule-list cases, direct refusal skip, dense actor twin), `host-input-map.json`, and Report 04 distinguish the ten rule-list content cases (`copy: false`, five per list for `accounts` and `revisions`, checking `invalid_list` and path at the facade without direct refusal comparison), scope dense Proxy-prototype list twins to actor lists (stating dense policy lists have no such comparison), cite `PG-SHAPE.revisions-proxy`, `HI-SH-05`, and `HI-SE-09`, and record `dense` survival (110/110) as a limit in Report 04. |
| **HI-R03-05** · CT-05, `tests/host-input-schema.test.ts:429, 448–454` | Report 04 line 61 | **Resolved** | `002` identifies the `scalarMember` → `scalar` (`host-marker.ts`) code path (verified at `src/host-input.ts:410–413`), states `C07-diagnostic-proxy` alone cannot distinguish a marker from `undefined`, and separates `C02-payload-proxy` and `C02-authority-proxy` (`unsupported_form`) from the generated twins (copy success, no `host input ` reason prefix, zero input calls). `host-input-schema.test.ts` header and inline comment at the twin push match; Report 04 records `marker` survival (110/110) as a limit. |
| **HI-R03-05** · CT-08, `002:1068–1069`, `tests/host-input-schema.test.ts:334–337, 411`, `src/coordinator.ts:1698–1701` | Report 04 line 62 | **Resolved** | `002` notes the immediate refusal return before actor extraction and the first `observeOwn` (verified at `src/coordinator.ts:1682–1685`), restricts the dynamic observation to the eight own getters over a Proxy prototype, and states an own-descriptor query on the envelope can escape those counters. `host-input-schema.test.ts` header and `observableEnvelope` JSDoc match; Report 04 records `descriptor` (40 finds, 36/36 pass) as a limit. |
| **HI-R03-06** · `src/host-input.ts:881–885`, `002:1070–1075`, `tests/host-input-schema.test.ts:495–501` | Report 04 line 63 | **Resolved** | `host-input.ts`, `002`, `host-input-schema.test.ts`, and `host-input-map.json` state that parameter names and order are compared with the entry table, record comparison covers enumerable own string keys and kinds (including record and outer byte-wrapper freezes), and hidden keys, symbols, member order, list optionality, and record gates are omitted. Report 04 records `hidden` survival (36/36) as a limit. |
| **HI-R03-06** · CT-09, `002:1074–1075`, `tests/host-input-schema.test.ts:12–14, 99–100` | Report 04 line 64 | **Resolved** | `002` and `host-input-schema.test.ts` state `Required` checks method presence only (not counter increments or member lookups), list the six counted methods (`now`, `deliver`, `isSafeToReplace`, `requestCancellation`, `check`, `invoke`), and describe the actual `host-input.claim-controls` sample (Driver safety and cancellation calls, envelope `executionId` and `emissions`, explicitly noting no edit injects a clock, contract, or adapter call). Verified against `mutations.json` (20 mutants). |
| **HI-R03-07** · CT-15, `002:445–455`, `report 03:60–65, 87` (sealed), `tests/sweep/preload.ts:50, 87–152` | Report 04 line 65 | **Resolved** | `002` (`Ambient reads`) and Report 04 cite `tests/sweep/preload.ts` (verified), note `ingress.test.ts` includes `new ExecutionCoordinator`, `index.isTerminal`, and `envelope.acceptIdentityText`, scope coordinator-method-only traces to `host-input-cases.test.ts` and `host-input-schema.test.ts`, note `host-input-reads.test.ts` opens no windows, distinguish opening no window from running inside a surrounding window, and retain review 02's split (54 inside / 54 outside takeover; 0/98 rule; 0/2 rule TDZ). |
| **HI-R03-08** · `002:1025–1029`, `mental-model/concepts/values.md:390` | Report 04 line 66 | **Resolved** | `values.md` notes scalar-only calls keep their own error channels, absent requests take the missing-field path, and links to `002#host-inputs-host-input-01`. `002` states the two scalar-only entries are outside the generated refusal set (`SHAPED`) and cites `C03-remove-scope-proxy` (`invalid_text` at `scope`), `C03-inspect-scope-proxy` (`RangeError`), and `ingress.test.ts:962–979` (`null` compared with an unknown destination, `unknown_destination`, position 0, null Execution ID — verified). |
| **HI-R03-08** · `002:348–350, 893–895, 1001–1002`, `017:133` (L-59), `src/coordinator.ts:1695–1697, 3122, 3168` | Report 04 line 67 | **Resolved** | `002` maps takeover to `TK-HOLD-NS` and `TK-REQ-MUT`, consent/withdrawal attribution to `ATTR-LATE` and `MF-1b`/`MF-1e`, `submitOutcome` visibility and hold attribution to `OUT-ID-SCOPES`, `OUT-NS-LATE-GETTER`, and `OUT-NS-LATE-CLOCK`, late-read guards to `MF-1a`/`MF-1b`/`MF-1c`/`MF-1e`, and payload ownership to `C02-bytes-owned`. `017` L-59 links to `002`'s later-mutation cases; `coordinator.ts` comments cite `OUT-ID-SCOPES`, `OUT-NS-LATE-GETTER`, `OUT-NS-LATE-CLOCK`, and `ATTR-LATE`. All test IDs verified present in `packages/kernel/tests/`. |
| **HI-R03-08** · `design 03:57`, `report 03:73, 79, 171–174` (sealed) | Report 04 line 68 | **Resolved** | Sealed originals preserved; `002` states `MF-1d` and `MF-9a` trigger no rule (verified in `tests/host-input-fixtures.ts:65,93`), and Report 04 supersedes the prior control references with exact `HI-WC` suffixes `01–10, 12–14, 16, 18, 21, 22` (verified against all 17 entries in `mutations.json`) and separates the six injected review-02 edits from `control` and `rule`. |
| **HI-R03-08** · CT-18, `report 02:207` (sealed) | Report 04 line 69 | **Resolved** | Report 04 labels unavailable `base01/run.mjs` as historical and points to the reproducible [base replay](review-03/base.mjs) against B's Kernel blobs (all 14 inventory IDs; `row` and `path` map controls). |

### 5. CI — **PASS**

Read once via `gh run view 49410160195` (plus `gh run view 49410160195 --log` to verify the `REVISION` and `SPEC` inputs directly; neither polled nor re-run):
```text
$ gh run view 49410160195
✓ claude/host-input-01 Packet verify · 49410160195
Triggered via workflow_dispatch about 4 hours ago

JOBS
✓ verify in 3h8m6s (ID 152082946884)
...
ARTIFACTS
packet-verify-09bab95d2b3e3b005b0f9fab2b17f876113c062e
```
From the run log (`Check inputs`, `Check out C with full history`, `Verify`, `Upload result`):
- `REVISION: 09bab95d2b3e3b005b0f9fab2b17f876113c062e` (`NEW_C`)
- `SPEC: docs/development/work/HOST-INPUT-01/verification.json` (`SPEC`)
- Checkout `ref: 09bab95d2b3e3b005b0f9fab2b17f876113c062e`; toolchain `node: v26.10.0`, `npm: 11.19.1`, `CPython (3.13.18)`
- Executed all 24 verification checks including `host-input.wrong-channel`, `host-input.claim-controls`, `typecheck`, `repository-tests`, `host-input-tests`, `host-input-map`, `kernel-sweeps`, `builder-docs`, and `area-gate`, exiting 0
- Uploaded artifact `packet-verify-09bab95d2b3e3b005b0f9fab2b17f876113c062e` (Artifact ID `16832639148`, SHA-256 `85c4f0bc51d001ced84e9a282487766427ce7f1f93a478e094a533c39c164371`)

### 6. Local tests at `NEW_C` — **PASS**

- **`npm run typecheck` (Node `v26.10.0`):**
  ```text
  $ PATH=/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:/usr/bin:/bin npm run typecheck
  (exit 0)
  > arrokothi-agent-kernel@0.8.1 typecheck
  > tsc --noEmit -p tsconfig.json
  ```
- **`packages/kernel/tests/host-input-schema.test.ts` (Node `v26.10.0`):**
  ```text
  $ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --test --experimental-strip-types packages/kernel/tests/host-input-schema.test.ts
  (exit 0)
  ℹ tests 36
  ℹ suites 0
  ℹ pass 36
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 181.166958
  ```

## Findings

None (`HI-R04-NN`: zero findings; no non-wording defect, no regression, no CI problem, and no escalation to bounded GPT-6 check).

## Disposition and handoff

- **Prior review-03 findings:** `HI-R03-01` **PASS**; `HI-R03-02` through `HI-R03-08` **Resolved** (PASS).
- **Packet criteria (`HI-1`–`HI-6`):** **PASS** under the combined record of [review 03](review-03.md) (retaining prior dispositions for `HI-1`–`HI-5` outside round 4's delta), this checklist's verification of the restored byte-wrapper freeze check (`HI-1`) and reconciled current records (`HI-6`), and CI run `49410160195`.
- **Scope and recorded limits:** All owner choices 01–07 and recorded limits in [017](../../017-known-limitations.md) (`L-09`, `L-11`, `L-58`–`L-61`), [002](../../002-implemented-kernel-baseline.md), and [implementation report 04](implementation-04.md) (including one ordinary state, `dense`, `marker`, `descriptor`, `hidden`, and the review-11 window limit) remain in force. No review of other packets, new state combinations, SDK behavior, or isolation is implied.
- **Next step:** Leave [007](../../007-work-packets.md) transcription and final cleanup (`Prompt C`) to the owner. Verdict is bound to H4 `3297b686f5934d0d52e46e30e2b2072c9f77ae4d`.

ACCEPT
