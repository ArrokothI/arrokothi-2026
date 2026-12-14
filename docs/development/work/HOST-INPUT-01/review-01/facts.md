# HOST-INPUT-01 review 01: collected facts

- **Product:** Google Antigravity
- **Model:** Gemini 4 Neon
- **Effort setting:** XHigh (`1.00`)
- **Date:** 2026-12-13 (local) / 2026-12-14 (UTC)

This file gathers facts for review `01` of packet `HOST-INPUT-01`. It gives no verdict, no severities
and no fixes. Each item includes the exact command run and its output (trimmed where long, keeping the
decisive lines).

| Name | Value |
|---|---|
| Packet / Review | `HOST-INPUT-01` / `01` |
| `BASE` | `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` |
| `PREV_C` | `f662187251528b944d83465a19fa4dcc144a79ac` |
| `NEW_C` | `a80e11e07d3104df63967dba79a6bdb71dd8a70f` |
| `NEW_H` | `0b37bb91125172d659d2cea1666ff09bd390acac` |
| Packet verify run | [49167596047](https://github.com/ArrokothI/arrokothi/actions/runs/49167596047) |
| Branch / Spec | `claude/host-input-01` / `docs/development/work/HOST-INPUT-01/verification.json` |
| Report | `docs/development/work/HOST-INPUT-01/implementation-01.md` |
| Probes | `npm run test:kernel-sweeps` |
| Facts branch | `antigravity/host-input-01-review-01-facts` (from `NEW_H`) |

- **Sources read at `NEW_H` (`0b37bb91...`):** [owner-choice-02.md](../owner-choice-02.md),
  [owner-choice-03.md](../owner-choice-03.md), [owner-choice-04.md](../owner-choice-04.md),
  [implementation-01.md](../implementation-01.md), [verification.json](../verification.json),
  [brief-01.md](../brief-01.md) and [design-check-01.md](../design-check-01.md).
- **Environment:** local checkout `/Users/rex-shih/Documents/ArrokothI/arrokothi`, Darwin arm64,
  Node `v26.10.0` (npm `11.19.1`) from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`,
  Python `3.14.6`. No extra clones were made. Nothing under `~/.claude/projects` was read.

## 1. Ancestry and the `NEW_C..NEW_H` file list

```text
$ git merge-base --is-ancestor a710f9c7b8f61ed6b4af31a639f1cdadc0460f78 f662187251528b944d83465a19fa4dcc144a79ac && echo "BASE<=PREV_C: 0" || echo "BASE<=PREV_C: nonzero"
BASE<=PREV_C: 0

$ git merge-base --is-ancestor f662187251528b944d83465a19fa4dcc144a79ac a80e11e07d3104df63967dba79a6bdb71dd8a70f && echo "PREV_C<=NEW_C: 0" || echo "PREV_C<=NEW_C: nonzero"
PREV_C<=NEW_C: 0

$ git merge-base --is-ancestor a80e11e07d3104df63967dba79a6bdb71dd8a70f 0b37bb91125172d659d2cea1666ff09bd390acac && echo "NEW_C<=NEW_H: 0" || echo "NEW_C<=NEW_H: nonzero"
NEW_C<=NEW_H: 0

$ git diff --name-status a80e11e07d3104df63967dba79a6bdb71dd8a70f..0b37bb91125172d659d2cea1666ff09bd390acac
M	docs/development/007-work-packets.md
M	docs/development/work/HOST-INPUT-01/implementation-01.md

$ git diff --stat=200 a80e11e07d3104df63967dba79a6bdb71dd8a70f..0b37bb91125172d659d2cea1666ff09bd390acac
 docs/development/007-work-packets.md                     |  2 +-
 docs/development/work/HOST-INPUT-01/implementation-01.md | 75 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++-------------
 2 files changed, 63 insertions(+), 14 deletions(-)

$ git diff -U0 a80e11e07d3104df63967dba79a6bdb71dd8a70f..0b37bb91125172d659d2cea1666ff09bd390acac -- docs/development/007-work-packets.md
diff --git a/docs/development/007-work-packets.md b/docs/development/007-work-packets.md
index 668eded1..75467851 100644
--- a/docs/development/007-work-packets.md
+++ b/docs/development/007-work-packets.md
@@ -755 +755 @@ there is no second editable “done” checkbox in 001.
-| HOST-INPUT-01 | WAITING_FOR_REVIEW | ... payload C `13afae0916555774e7283e8890b621b8a6cc1204`; [implementation report 01](work/HOST-INPUT-01/implementation-01.md) is H; spec [`verification.json`](work/HOST-INPUT-01/verification.json). ...
+| HOST-INPUT-01 | WAITING_FOR_REVIEW | ... payload C `a80e11e07d3104df63967dba79a6bdb71dd8a70f`; [implementation report 01](work/HOST-INPUT-01/implementation-01.md) is H; spec [`verification.json`](work/HOST-INPUT-01/verification.json). ... Packet verify run 49151685433 at the first C (`13afae09`) failed `tool-tests` and both mutation registries on repository pins the packet moved; the report's deviation 9 corrects them, and [owner choice 04](work/HOST-INPUT-01/owner-choice-04.md) narrows two earlier registry witnesses (the realm hop fires before the call; `RC-ELEMENT-READ` leaves `value-cost.c1.dispatch`). ...
```

`BASE` is an ancestor of `PREV_C`, `PREV_C` is an ancestor of `NEW_C`, and `NEW_C` is an ancestor of
`NEW_H` (1 commit: `0b37bb91`). `NEW_C..NEW_H` changes only `docs/development/007-work-packets.md`
(line 755, the `HOST-INPUT-01` row) and `docs/development/work/HOST-INPUT-01/implementation-01.md`
(modified, because an earlier version of `implementation-01.md` was committed in `5904d1a5` prior to
`NEW_C`).

## 2. The `PREV_C..NEW_C` diff

### Commit log (`BASE..NEW_H`)

```text
$ git log --oneline a710f9c7b8f61ed6b4af31a639f1cdadc0460f78..0b37bb91125172d659d2cea1666ff09bd390acac
0b37bb91 (HEAD -> claude/host-input-01, origin/claude/host-input-01) HOST-INPUT-01: implementation report 01 and the 007 row for C a80e11e0 (WAITING_FOR_REVIEW)
a80e11e0 HOST-INPUT-01: RC-ELEMENT-READ leaves value-cost.c1.dispatch (owner choice 04)
fce427d5 HOST-INPUT-01: owner choice 04 (two registry witnesses after Packet verify run 49151685433)
d52cc423 HOST-INPUT-01: registry and tool-test upkeep for Packet verify run 49151685433
5904d1a5 HOST-INPUT-01: implementation report 01 and the 007 row (WAITING_FOR_REVIEW)
13afae09 HOST-INPUT-01: owner choice 03 (the adoption corpus during the build) and its limit list
7ae2d623 HOST-INPUT-01: the listing target's input anchor is its whole Proxy statement
242f09fb HOST-INPUT-01: recovery-ambient member target cites one-statement, unique anchors
42fb1a4e HOST-INPUT-01: adoption preserved table regenerated at c1973114
c1973114 HOST-INPUT-01: keep fault-sweep.test.ts's line positions as at base (register keys unchanged)
d6c95fea HOST-INPUT-01: close the two complete origins whose leaves were converted; keep the fault-sweep pin
72311b35 HOST-INPUT-01: adoption preserved table regenerated at 63603f22
63603f22 HOST-INPUT-01: holds register recomputed at C (adoption corpus upkeep)
1866455b HOST-INPUT-01: payload C (records, fault oracle, test map, registry upkeep, verification spec)
e080ed64 HOST-INPUT-01: runners for host-input-cases.json, CS-NS and PG-SHAPE rows, ABL-B15/B16 retired (build in progress)
e26a292f HOST-INPUT-01: entry copies, branded copy types and the HI-5 guards (build in progress)
0a970cc8 HOST-INPUT-01: expected observations before their runners (HI-3 shapes, design check counterexamples, inherited accounts)
68e4593d HOST-INPUT-01: amend design 01 for owner choice 01 and design check 01's ten findings
f6621872 HOST-INPUT-01: owner choice 02 (design check 01's ten findings accepted; 017 limit; K2.2b rule-inheritance defect fixed here; build starts)
9f6bdfb9 (origin/codex/host-input-01-design-check, codex/host-input-01-design-check) HOST-INPUT-01: approve design 01 with required changes under owner choice 01
830fc7aa HOST-INPUT-01: owner choice 01 (design Q1 option (c): refuse ill-typed caller values at entry)
742287e1 HOST-INPUT-01: design 01 (entry copy of host inputs, plain data only)
```

### File list with stat (`PREV_C..NEW_C`)

```text
$ git diff --stat=200 f662187251528b944d83465a19fa4dcc144a79ac..a80e11e07d3104df63967dba79a6bdb71dd8a70f
 docs/development/002-implemented-kernel-baseline.md                      |   137 +-
 docs/development/007-work-packets.md                                     |     2 +-
 docs/development/017-known-limitations.md                                |    11 +-
 docs/development/kernel-ownership.md                                     |     4 +-
 docs/development/work/HOST-INPUT-01/design-01.md                         |   466 ++++-
 docs/development/work/HOST-INPUT-01/host-input-map.test.ts               |   133 ++
 docs/development/work/HOST-INPUT-01/implementation-01.md                 |   266 +++
 docs/development/work/HOST-INPUT-01/owner-choice-03.md                   |    40 +
 docs/development/work/HOST-INPUT-01/owner-choice-03/limited-members.json |    14 +
 docs/development/work/HOST-INPUT-01/owner-choice-04.md                   |    47 +
 docs/development/work/HOST-INPUT-01/verification.json                    |   811 ++++++++
 mental-model/concepts/values.md                                          |    14 +-
 mental-model/mechanisms/authority.md                                     |     2 +-
 mental-model/mechanisms/execution-cycle.md                               |     2 +-
 mental-model/roadmap.md                                                  |     4 +-
 mental-model/sources.md                                                  |     5 +-
 packages/kernel/src/admission.ts                                         |   164 +-
 packages/kernel/src/coordinator.ts                                       |   424 +++--
 packages/kernel/src/effect-mode.ts                                       |    59 +-
 packages/kernel/src/envelope.ts                                          |     8 +-
 packages/kernel/src/host-input.ts                                        |   758 ++++++++
 packages/kernel/src/host-marker.ts                                       |    68 +
 packages/kernel/src/identity.ts                                          |    45 +-
 packages/kernel/src/outcome.ts                                           |    68 +-
 packages/kernel/src/state.ts                                             |    10 +-
 packages/kernel/tests/admission-ablation.test.ts                         |    44 +-
 packages/kernel/tests/admission-cases.json                               |   212 ++-
 packages/kernel/tests/admission-family.ts                                |    11 +-
 packages/kernel/tests/admission-runs.ts                                  |   225 ++-
 packages/kernel/tests/ambient-reads.test.ts                              |     3 +-
 packages/kernel/tests/binding-facade.ts                                  |    77 +-
 packages/kernel/tests/byte-consumers.test.ts                             |    13 +-
 packages/kernel/tests/byte-shadow-child.ts                               |     5 +-
 packages/kernel/tests/cancellation.test.ts                               |    14 +-
 packages/kernel/tests/canonical-intrinsics.ts                            |     3 +-
 packages/kernel/tests/contract-oracle.test.ts                            |     7 +-
 packages/kernel/tests/control-commits.test.ts                            |    14 +-
 packages/kernel/tests/control-observation.test.ts                        |    54 +-
 packages/kernel/tests/counting.ts                                        |    58 +
 packages/kernel/tests/creation.test.ts                                   |    92 +-
 packages/kernel/tests/dispatch.test.ts                                   |   156 +-
 packages/kernel/tests/fault-oracle.test.ts                               |    84 +-
 packages/kernel/tests/fault-sweep.test.ts                                |     6 +-
 packages/kernel/tests/host-input-cases.json                              |   518 ++++++
 packages/kernel/tests/host-input-cases.test.ts                           |    13 +
 packages/kernel/tests/host-input-entries.test.ts                         |    50 +
 packages/kernel/tests/host-input-entries.ts                              |   142 ++
 packages/kernel/tests/host-input-fixtures.ts                             |    68 +
 packages/kernel/tests/host-input-guard.test.ts                           |    88 +
 packages/kernel/tests/host-input-map.json                                |   857 +++++++++
 packages/kernel/tests/host-input-runs.ts                                 |   708 +++++++
 packages/kernel/tests/host-members.test.ts                               |    39 +-
 packages/kernel/tests/ingress.test.ts                                    |    71 +-
 packages/kernel/tests/origin-regressions.test.ts                         |    23 +-
 packages/kernel/tests/receipts.test.ts                                   |   122 +-
 packages/kernel/tests/recovery-ambient.test.ts                           |    85 +-
 packages/kernel/tests/refusal-diagnostics-fixture.ts                     |    18 +-
 packages/kernel/tests/review-11-probes.test.ts                           |    35 +-
 packages/kernel/tests/state-plans.test.ts                                |     9 +-
 packages/kernel/tests/sweep/fault-child.ts                               |     3 +-
 packages/kernel/tests/sweep/fault-oracle.ts                              |    82 +-
 packages/kernel/tests/sweep/fault-scenarios.ts                           |    31 +
 packages/kernel/tests/types/host-input-copies.ts                         |   257 +++
 packages/kernel/tests/waits-timers.test.ts                               |    10 +-
 packages/kernel/tests/whole-view-ambient.test.ts                         |    48 +-
 packages/kernel/tests/zone-analysis.ts                                   |   246 ++-
 packages/kernel/tests/zone-inventory.ts                                  |    36 +-
 tests/conformance/architecture/kernel-landing-zone.test.ts               |     4 +-
 tests/fixtures/packet-tools/adoption.json                                | 11933 ++++++++++++++++++++++++++-------------------------------------------------------------------------------------------
 tests/fixtures/packet-tools/mutations.json                               |   103 +-
 tests/fixtures/packet-tools/oracle-controls.json                         |     2 +-
 tests/fixtures/packet-tools/value-cost-source-files.json                 |     2 +
 tests/fixtures/packet-tools/value-cost.json                              |    38 +-
 tests/tooling/realm-byte-port.mjs                                        |     8 +-
 tests/tooling/test_preserved_tools.py                                    |     6 +-
 tests/tooling/test_transfer_limits.py                                    |    11 +-
 tests/tooling/test_venv_detector.py                                      |    14 +-
 77 files changed, 9962 insertions(+), 10358 deletions(-)

$ git diff --check f662187251528b944d83465a19fa4dcc144a79ac..a80e11e07d3104df63967dba79a6bdb71dd8a70f; echo "diff_check=$?"
diff_check=0
```

### Protected paths

```text
$ git diff --name-status f662187251528b944d83465a19fa4dcc144a79ac..a80e11e07d3104df63967dba79a6bdb71dd8a70f -- tests/conformance/k0 tests/conformance/k0-candidate packages/kernel/package.json package-lock.json
(no output; exit 0)
```

No changes in `tests/conformance/k0`, `tests/conformance/k0-candidate`, `packages/kernel/package.json`
or `package-lock.json`.

### 64-hex identity strings removed from tests (`PREV_C..NEW_C`)

```text
$ python3 -c '
import re, subprocess
C1 = "f662187251528b944d83465a19fa4dcc144a79ac"
C2 = "a80e11e07d3104df63967dba79a6bdb71dd8a70f"
diff = subprocess.check_output(["git", "diff", "-U0", C1, C2, "--", "packages/kernel/tests", "packages/core/tests", "packages/sdk/tests", "tests/conformance", "tests/tooling", "tests/archive", "examples"], text=True)
pat = re.compile(r"[0-9a-fA-F]{64}")
hits = []
cur = None
for line in diff.splitlines():
    if line.startswith("--- "):
        cur = line[4:]
    elif line.startswith("-") and not line.startswith("---"):
        for m in pat.findall(line):
            hits.append((cur, m, line[1:].strip()))
print("test_code_removed_64hex:", len(hits))
'
test_code_removed_64hex: 0
```

Zero 64-hex strings were removed from test source files (`packages/*/tests/**`, `tests/conformance/**`,
`tests/tooling/**`, `tests/archive/**`, `examples/**`, and newly added
`docs/development/work/HOST-INPUT-01/host-input-map.test.ts`).

Under `tests/fixtures/packet-tools/`, 64-hex hashes appear on removed lines in three JSON fixture files:

```text
$ python3 -c '
import re, subprocess
diff = subprocess.check_output(
    ["git", "diff", "-U0", "f662187251528b944d83465a19fa4dcc144a79ac..a80e11e07d3104df63967dba79a6bdb71dd8a70f", "--", "tests", "packages", "examples", "docs/development/work/HOST-INPUT-01/host-input-map.test.ts"],
    text=True
)
pat = re.compile(r"\b[0-9a-fA-F]{64}\b")
cur_file = None
removed = {}
added = {}
for line in diff.splitlines():
    if line.startswith("+++ b/"):
        cur_file = line[6:]
    elif line.startswith("--- a/") and cur_file is None:
        cur_file = line[6:]
    elif line.startswith("-") and not line.startswith("---"):
        for m in pat.findall(line):
            removed.setdefault(cur_file, []).append((m, line[1:].strip()))
    elif line.startswith("+") and not line.startswith("+++"):
        for m in pat.findall(line):
            added.setdefault(cur_file, []).append(m)

for f in sorted(removed):
    add_set = set(added.get(f, []))
    rem_items = removed[f]
    unique_rem = sorted(set(x[0] for x in rem_items))
    truly_gone = [h for h in unique_rem if h not in add_set]
    print(f"FILE: {f} | total_removed_occurrences={len(rem_items)} | unique_removed={len(unique_rem)} | absent_from_added={len(truly_gone)}")
'
FILE: tests/fixtures/packet-tools/adoption.json | total_removed_occurrences=1182 | unique_removed=24 | absent_from_added=20
FILE: tests/fixtures/packet-tools/mutations.json | total_removed_occurrences=14 | unique_removed=13 | absent_from_added=13
FILE: tests/fixtures/packet-tools/value-cost.json | total_removed_occurrences=4 | unique_removed=3 | absent_from_added=3
```

- **`tests/fixtures/packet-tools/mutations.json`** (13 unique `mutation-<64-hex>` IDs across 14
  occurrences; each replaced in place by a new `mutation-<64-hex>` ID):
  - `d216b9ae922ef69c11cf508e47522b488244753d25ec86c132fd574e28e3e9b1` -> `4ab838483b206d3369ee9b008a90a996ff5ebd9555b68da47d77ed1f821ea82b`
  - `86b76c972f56d502c688dc7025cd17c334db3f7fcba2ec87c1833a4c3bdcea8e` -> `aaf7f634b2df4c67373ea0d1ee5679ca415402c55fd06954379491b340c85864`
  - `f497faffa4b48efc161fda566ef674b5654781fa5943f68d7d958c15e26967cf` -> `87a878e31e699f3ce94664a26a5bd46d9e78162045f154544dfd707078857f11`
  - `bc9e39c2cc531603eabb14fbd885b585b40842f5e8ed36e3b2b3f1e35bf30fb0` -> `6107ecbe566ea82bee8df2e5c0436c7372d2a50d4fcac950f995a195c4d1222b`
  - `36e2efb3c55ae40d5038634393b61bf80af73d8c0200563a9687613784298704` -> `21ab67fe3525bd1b2a34058a3e1d0d58674a86d6e6de62d42b5fc15383bc55e3`
  - `7520310e03fa93cf1244d08afd724293e178147d7af2006d368269ca47eaedd2` -> `34e905a13e1b418c2f7f6824d10f95afd4bf62fe69286f65a29811d38299d868`
  - `448a8649eefb793cbf383eb65b68666e4ae6e54509bb48f577f2ef6d04821b03` -> `dd1640ac81923ba91cd86d86457d5cdab3669214828e5a999629edb542bdfaef`
  - `8d5e5f7d2a2e41ab2c02300f0cce2c9ea941e402a373310ecf2ec087b8940f61` -> `1e09856badaac85c22497265f9330083a50ae7e22b89f91a86c033560cc1bc23`
  - `c110e81b6cfdaf221d43e0daafb3e5c47a9b068ea209dbdac4afdba64f1303c2` (2 occurrences) -> `bdc64ffa928cb76f497b10a6711b0d16d303d14e3b1d72c8adddae9c865f02f7`
  - `19985724e5732c3056cc91452b2d6e09fbb198b9ce00593cf85f474109780a6d` -> `31629b84a43727979567b31ae6529a0842011ef91afe50e298355d451b6b51c7`
  - `ca1c9b7dfe377b200b3758794a602198374c206f256df0b4aaa7c5a1d4f306ec` -> `9063df93567a7daa10d8b02f95dbdd00f1481db3bc220b9f303c5a8480896d43`
  - `d2509d12b787defa682c62f4e01bf668b8143b285e2148b9fcfa4202dd8aeead` -> `5fbf69392a5222aaa4e2502b80aa2448298b754b4ff9699db1171f0bf2cd00ed`
  - `616cebbed218ffd0c5db6e7a33c73a8eca0b0823fdcd7c94fc0b614e61f2a593` -> `2e43fa011652c2594fa9b64240d874feca96096e2238b1c15c3faf00ec4879ac`
- **`tests/fixtures/packet-tools/value-cost.json`** (3 unique `mutation-<64-hex>` IDs across 4
  occurrences):
  - `67598e7b97e00c3a134210920e8f76e007ff9bfc6082c87d86b7906b2a66719c` (`RC-ELEMENT-READ` removed from `value-cost.c1.dispatch`; still present in the six other C1 cases)
  - `0c93b43b203b3054b6fcb0821020d05ff53d576198f7d184a466e1482eb65173` (2 occurrences, `MO1-outcome-captured-before-visibility` in `value-diagnostic-work` and `value-refusal-cost`) -> `089062e47e2af334330a41ea48fc75e1327570300ce13ebfd98b06c66752ef50`
  - `45f82a5c0362a2761040a8291410d67166ab6ce5c53815d4f7c637569b6dc1af` (`MR1-recovery-short-circuits-lists` in `value-diagnostic-work`) -> `9a65382abb955f067c3df38afb2cf4d7e467d8cd54d1b812de13b247d998d474`
- **`tests/fixtures/packet-tools/adoption.json`** (24 unique 64-hex strings on removed lines; 4 still
  present on added lines, 20 absent from added lines):
  - 12 `mutation-<64-hex>` references matching re-anchored entries in `mutations.json`:
    `19985724...`, `36e2efb3...`, `448a8649...`, `616cebbe...`, `7520310e...`, `86b76c97...`,
    `8d5e5f7d...`, `bc9e39c2...`, `c110e81b...`, `ca1c9b7d...`, `d2509d12...`, `f497faff...`
  - 5 anchor `"sha256"` hashes:
    `0d9e83f855ca482546ab2d801d1f907635656c860a37b9b53a512c7ad60c5631`,
    `3f59c1d7db7d62a17022945ea24a91db40e5c98035886ac761f1de1c6e3ae6ca`,
    `50f24597382ec108bd3bbed83baacaa974e3a8d99f6a5d468c056cc123ef4f21`,
    `ad1e22d5245e0068166abb50e6139dab6803e709bc21709d4b19d21131b2a162`,
    `d3e634659cdddb4265e7e54092b9c8b7058abdd0ee76410038002b6081f08d38`
  - 3 `"reads"` hashes in `preserved`:
    `5a2f2e0b9b194caa302297e9ae088eb4b7e709bc10a85ed91ec9e1c0827fe327` (`fault-sweep.test.ts`),
    `98c111316671e47c32acaa5ca3ff04161b15c4b27eda587939bf6ebe24a69f67` (`kernel-landing-zone.test.ts`),
    `f71b770119f1b0ac5d9f8cd614de9fe1faaff1a5fbab8a9c40e011d19e2823e5` (`fault-oracle.test.ts`)

## 3. CI: Packet verify run `49167596047`

`gh run view` ran once (no polling), outside the sandbox so `gh` could read `~/.config/gh/config.yml`
and reach GitHub.

```text
$ gh run view 49167596047 --repo ArrokothI/arrokothi
✓ claude/host-input-01 Packet verify · 49167596047
Triggered via workflow_dispatch about 2 hours ago

JOBS
✓ verify in 2h42m29s (ID 151250655486)

ANNOTATIONS
! Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/checkout@v4, actions/setup-node@v4, actions/setup-python@v5, actions/upload-artifact@v4. For more information see: https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/
verify: .github#2

ARTIFACTS
packet-verify-a80e11e07d3104df63967dba79a6bdb71dd8a70f
```

Artifact metadata, download, SHA-256 and extraction:

```text
$ gh api repos/ArrokothI/arrokothi/actions/runs/49167596047/artifacts --jq '.artifacts[] | {id,name,size_in_bytes,digest,expired,created_at,workflow_run}'
{
  "created_at": "2026-12-14T00:23:41Z",
  "digest": "sha256:6a7fc1502b52d6e58ce75574801c87824cf035d9ea7a5120548943496d9febdc",
  "expired": false,
  "id": 16705960817,
  "name": "packet-verify-a80e11e07d3104df63967dba79a6bdb71dd8a70f",
  "size_in_bytes": 3373605,
  "workflow_run": {
    "head_branch": "claude/host-input-01",
    "head_repository_id": 1340987912,
    "head_sha": "0b37bb91125172d659d2cea1666ff09bd390acac",
    "id": 49167596047,
    "repository_id": 1340987912
  }
}

$ gh api repos/ArrokothI/arrokothi/actions/artifacts/16705960817/zip > <scratch>/ci-49167596047/packet-verify-a80e11e0.zip

$ shasum -a 256 <scratch>/ci-49167596047/packet-verify-a80e11e0.zip
6a7fc1502b52d6e58ce75574801c87824cf035d9ea7a5120548943496d9febdc  <scratch>/ci-49167596047/packet-verify-a80e11e0.zip

$ unzip -o -q <scratch>/ci-49167596047/packet-verify-a80e11e0.zip -d <scratch>/ci-49167596047/artifact
$ find <scratch>/ci-49167596047/artifact -maxdepth 2 | sort
<scratch>/ci-49167596047/artifact
<scratch>/ci-49167596047/artifact/run.txt
<scratch>/ci-49167596047/artifact/summary.json
<scratch>/ci-49167596047/artifact/verify.json
<scratch>/ci-49167596047/artifact/verify.stderr.log

$ shasum -a 256 <scratch>/ci-49167596047/artifact/*
4dce3d557971fd21e46720f1ad9bc16bee4bec66725176d6477f49c22ef9ac15  <scratch>/ci-49167596047/artifact/run.txt
606e24b44af5bf4f43fe6e043d5cd1d8e46e947b5ba8940089b40181f1e9211a  <scratch>/ci-49167596047/artifact/summary.json
555bbd3ff92c7c33417242243dfb708dea7196ba39870e57cfd149aa87b5ad72  <scratch>/ci-49167596047/artifact/verify.json
4ad187af43fa9dee93fb43a66fb14c6c1b43d4b58024fc3ccb1fcb1fd890a1e1  <scratch>/ci-49167596047/artifact/verify.stderr.log

$ cat <scratch>/ci-49167596047/artifact/run.txt
revision=a80e11e07d3104df63967dba79a6bdb71dd8a70f
spec=docs/development/work/HOST-INPUT-01/verification.json
head=a80e11e07d3104df63967dba79a6bdb71dd8a70f
node=v26.10.0 npm=11.19.1 python=Python 3.13.18
runner=Linux x86_64 cpus=4
started=2026-12-13T21:41:35Z
finished=2026-12-14T00:23:40Z
exit=0
```

The downloaded artifact zip SHA-256 (`6a7fc1502b52d6e58ce75574801c87824cf035d9ea7a5120548943496d9febdc`)
matches the GitHub API `digest`. `workflow_run.head_sha` is `NEW_H` (`0b37bb91...`).

Extraction from `artifact/verify.json`:

```text
$ python3 -c '
import json
d = json.load(open("<scratch>/ci-49167596047/artifact/verify.json"))
print("operation:", d.get("operation"))
print("revision:", d.get("revision"))
print("specification:", d.get("specification"))
print("result:", d.get("result"))
print("result_reuse:", d.get("result_reuse"))
print("acceptance:", d.get("acceptance"))
print("profiles_not_run:", [p.get("id") for p in d.get("profiles_not_run", [])])
print("checks_total:", len(d["checks"]), "checks_passed:", sum(1 for c in d["checks"] if c.get("passed") is True))
for c in d["checks"]:
    r = c.get("result")
    nested = r.get("result") if isinstance(r, dict) else r
    counts = c.get("counts") or (r.get("counts") if isinstance(r, dict) else None)
    print(c["id"], "passed=" + str(c.get("passed")), "exit=" + str(c.get("exit")), "status=" + str(c.get("status")), "nested_result=" + str(nested), "counts=" + (json.dumps(counts) if counts else "None"), sep="\t")
'
operation: verify
revision: a80e11e07d3104df63967dba79a6bdb71dd8a70f
specification: docs/development/work/HOST-INPUT-01/verification.json
result: checks_passed
result_reuse: False
acceptance: not evaluated
profiles_not_run: ['live-provider', 'large-memory-timing']
checks_total: 24 checks_passed: 24
tool-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 777}
inventory	passed=True	exit=None	status=None	nested_result=provenance_verified	counts={"artifact": 208, "mention": 1333, "additional": 8}
adoption	passed=True	exit=None	status=None	nested_result=mappings_complete	counts={"origins": 1549, "counterexamples": 619, "families": 26, "members": 415, "suite_targets": 76, "preserved": 23, "kills": 0}
dimensions	passed=True	exit=None	status=None	nested_result=coverage_reported	counts=None
registered-mutants	passed=True	exit=None	status=None	nested_result=selected_cases_passed	counts={"killed": 356}
refusal-mutants	passed=True	exit=None	status=None	nested_result=selected_cases_passed	counts={"killed": 358}
value-cost-mutants	passed=True	exit=None	status=None	nested_result=selected_cases_passed	counts={"killed": 237}
refusal-census	passed=True	exit=0	status=finished	nested_result=None	counts=None
oracle-census	passed=True	exit=0	status=finished	nested_result=None	counts=None
typecheck	passed=True	exit=0	status=finished	nested_result=None	counts=None
repository-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 5929, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k21-effect-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 83, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k22a-contract-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 351, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k22b-admission-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 861, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
host-input-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 496, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
host-input-map	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 3, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
archive-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 4, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
kernel-sweeps	passed=True	exit=0	status=finished	nested_result=None	counts=None
race-search	passed=True	exit=0	status=finished	nested_result=None	counts=None
value-cost-dimensions	passed=True	exit=0	status=finished	nested_result=None	counts=None
value-cost-continuations	passed=True	exit=0	status=finished	nested_result=None	counts=None
example-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 18, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
builder-docs	passed=True	exit=0	status=finished	nested_result=None	counts=None
area-gate	passed=True	exit=None	status=None	nested_result=reported	counts=None
```

`verify.json` confirms `revision` equals `NEW_C` (`a80e11e07d3104df63967dba79a6bdb71dd8a70f`),
`specification` equals `SPEC` (`docs/development/work/HOST-INPUT-01/verification.json`), overall
`result` is `checks_passed` (`24/24` checks passed), and `area-gate` (`advisory: true`) reports
`base: a710f9c7b8f61ed6b4af31a639f1cdadc0460f78`, `changed_paths: 80`, `behaviour_paths: 61`,
`touched_areas: ["packages/kernel", "tests/conformance/architecture", "tooling"]`, `open_origins: 0`.

## 4. Probes at `NEW_C` (`npm run test:kernel-sweeps`) and EXTRA (a)

### Procedure

```text
$ git checkout --detach a80e11e07d3104df63967dba79a6bdb71dd8a70f && git rev-parse HEAD
HEAD is now at a80e11e0 HOST-INPUT-01: RC-ELEMENT-READ leaves value-cost.c1.dispatch (owner choice 04)
a80e11e07d3104df63967dba79a6bdb71dd8a70f

$ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --version && /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/npm --version
v26.10.0
11.19.1

$ PATH=/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:/usr/bin:/bin:/usr/sbin:/sbin npm run test:kernel-sweeps
(exit 0; duration 16m31s; decisive lines quoted below)

$ git switch claude/host-input-01 && git rev-parse HEAD && git status --short --branch
Previous HEAD position was a80e11e0 HOST-INPUT-01: RC-ELEMENT-READ leaves value-cost.c1.dispatch (owner choice 04)
Switched to branch 'claude/host-input-01'
Your branch is up to date with 'origin/claude/host-input-01'.
0b37bb91125172d659d2cea1666ff09bd390acac
## claude/host-input-01...origin/claude/host-input-01
```

### Probe output (trimmed; middle `PASS` lines omitted)

```text
> arrokothi-agent-kernel@0.8.1 test:kernel-sweeps
> node --experimental-strip-types --no-warnings packages/kernel/tests/sweep/fault-child.ts --summary && node --experimental-strip-types --no-warnings packages/kernel/tests/sweep/run-poison-sweep.ts

PASS recover: enter a code hold [recoverExecution L2281]: 561 operations; 549 threw: no-call state; 12 refused: exactly one refusal recorded; 1 completed
... (99 intervening PASS scenario lines; 0 FAIL lines, 0 VIOLATION lines across all 104 scenarios) ...
PASS outcome: refused by the entry copy, a caller accessor [submitOutcome L1699]: 5 operations; 5 threw: no-call state; 1 completed
PASS takeover: refused by the entry copy, a Proxy request [requestTakeover L2008]: 53 operations; 53 threw: no-call state; 1 completed
PASS recover: refused by the entry copy, a request accessor [recoverExecution L2203]: 56 operations; 56 threw: no-call state; 1 completed
PASS report: refused by the entry copy, an inherited member [reportProtocolFailure L2304]: 64 operations; 64 threw: no-call state; 1 completed
EXIT INVENTORY: 67 exits, 67 taken, 0 violations
FAULT SWEEP PASSED: 104 scenarios, 29724 runs, 0 violations; 24 intercepted operations
ENV node=v26.10.0 platform=darwin arch=arm64
SCOPE 81 Kernel test files; 552 poisoned names on Object.prototype, Function.prototype, Array.prototype, String.prototype; modes off,count,throw,reenter
OUT /var/folders/c3/jvkvjr6d701gtyf5sf6gn_fw0000gn/T/kernel-poison-sweep-EZFocx
RUN off: {"exit":0,"tests":2769,"pass":2769,"fail":0,"cancelled":0,"skipped":0,"todo":0,"seconds":62}
RUN count: {"exit":0,"tests":2769,"pass":2769,"fail":0,"cancelled":0,"skipped":0,"todo":0,"seconds":261}
RUN throw: {"exit":0,"tests":2769,"pass":2769,"fail":0,"cancelled":0,"skipped":0,"todo":0,"seconds":363}
RUN reenter: {"exit":0,"tests":2769,"pass":2769,"fail":0,"cancelled":0,"skipped":0,"todo":0,"seconds":296}
MODE off: {"windows":19366,"calls":19419,"liveProbes":0,"callerFirings":0,"handlerFirings":0,"reentries":0,"zoneFirings":0,"skippedSlots":0}
MODE count: {"windows":19366,"calls":19419,"liveProbes":19366,"callerFirings":770,"handlerFirings":9,"reentries":0,"zoneFirings":0,"skippedSlots":58098}
MODE throw: {"windows":19366,"calls":19419,"liveProbes":19366,"callerFirings":770,"handlerFirings":9,"reentries":0,"zoneFirings":0,"skippedSlots":58098}
MODE reenter: {"windows":19366,"calls":19419,"liveProbes":19366,"callerFirings":770,"handlerFirings":9,"reentries":0,"zoneFirings":0,"skippedSlots":58098}
BOUNDARY 19366 outermost windows; 19419 traced calls per run
POISON SWEEP PASSED
```

Log line count verification:

```text
$ python3 -c '
text = open("<task-57-output>").read()
lines = text.splitlines()
print("total_lines:", len(lines))
print("PASS_lines:", len([l for l in lines if l.startswith("PASS ")]))
print("FAIL/VIOLATION_lines:", len([l for l in lines if l.startswith("FAIL ") or "VIOLATION" in l]))
print("entry_copy_lines:", len([l for l in lines if "refused by the entry copy" in l]))
'
total_lines: 127
PASS_lines: 104
FAIL/VIOLATION_lines: 0
entry_copy_lines: 4
```

### Variant / schedule summary

`npm run test:kernel-sweeps` does not mutate production code into variants; it runs two sweeps on
unmodified `NEW_C`:

- **Fault-injection sweep (`fault-child.ts --summary`):** `104` scenarios (`29,724` runs, `24`
  intercepted operations, `67/67` coordinator exits taken); `0` scenarios failed and `0` violations
  were reported.
- **Poisoned-prototype sweep (`run-poison-sweep.ts`):** `4` modes (`off`, `count`, `throw`,
  `reenter`) across `81` Kernel test files (`552` poisoned names on `Object.prototype`,
  `Function.prototype`, `Array.prototype`, `String.prototype`); `2,769/2,769` tests passed in every
  mode (`0` failing maintained rows or tests, `0` `zoneFirings`, `0` `reentries`, `19,366` live
  probes on `count`/`throw`/`reenter`).

### EXTRA (a): four entry-copy refusal scenarios and `packages/kernel/tests/fault-sweep.test.ts`

1. **Four entry-copy refusal scenarios in the full sweep:** Yes, all four ran and passed in
   `npm run test:kernel-sweeps` (including both `takeover:` and `report:`, as well as `outcome:`
   and `recover:`):
   - `PASS outcome: refused by the entry copy, a caller accessor [submitOutcome L1699]: 5 operations; 5 threw: no-call state; 1 completed`
   - `PASS takeover: refused by the entry copy, a Proxy request [requestTakeover L2008]: 53 operations; 53 threw: no-call state; 1 completed`
   - `PASS recover: refused by the entry copy, a request accessor [recoverExecution L2203]: 56 operations; 56 threw: no-call state; 1 completed`
   - `PASS report: refused by the entry copy, an inherited member [reportProtocolFailure L2304]: 64 operations; 64 threw: no-call state; 1 completed`
2. **Byte comparison of `packages/kernel/tests/fault-sweep.test.ts` between `BASE` and `NEW_C`:**

```text
$ git rev-parse a710f9c7b8f61ed6b4af31a639f1cdadc0460f78:packages/kernel/tests/fault-sweep.test.ts a80e11e07d3104df63967dba79a6bdb71dd8a70f:packages/kernel/tests/fault-sweep.test.ts
41069e6126ee7ee96c7ab06719a9cf674d9ca550
3c6049a41191e45d9a73a5507e34d29ad5b25e75

$ git diff a710f9c7b8f61ed6b4af31a639f1cdadc0460f78 a80e11e07d3104df63967dba79a6bdb71dd8a70f -- packages/kernel/tests/fault-sweep.test.ts
diff --git a/packages/kernel/tests/fault-sweep.test.ts b/packages/kernel/tests/fault-sweep.test.ts
index 41069e61..3c6049a4 100644
--- a/packages/kernel/tests/fault-sweep.test.ts
+++ b/packages/kernel/tests/fault-sweep.test.ts
@@ -12,8 +12,8 @@
  * all 17 `requestTakeover` scenarios, including review 11's seed (an exception immediately before the
  * takeover's new Activation is built; clean code leaves the view unchanged and the next input at
  * position 3) and review 12's five safety-callback exits, and the 8 refusals of the other two methods
- * that stop before value capture. The complete sweep of all 66 scenarios is
- * `npm run test:kernel-sweeps`.
+ * that stop before value capture. The complete sweep of all 104 scenarios, with HOST-INPUT-01's four entry-copy
+ * refusals (design 01 §8.8; the subset excludes them, so this test stays as reviewed), is `npm run test:kernel-sweeps`.
  */

 import { test } from "node:test";
@@ -34,7 +34,7 @@ interface Report {
 }

 const SUBSET = [
-  "report:",
+  "!refused by the entry copy", "report:",
   "takeover:",
   "recover: refused without control power",
   "recover: refused malformed request",

$ python3 -c '
import subprocess
B = "a710f9c7b8f61ed6b4af31a639f1cdadc0460f78"
C = "a80e11e07d3104df63967dba79a6bdb71dd8a70f"
fs_b = subprocess.check_output(["git", "show", f"{B}:packages/kernel/tests/fault-sweep.test.ts"], text=True)
fs_c = subprocess.check_output(["git", "show", f"{C}:packages/kernel/tests/fault-sweep.test.ts"], text=True)
lines_b, lines_c = fs_b.splitlines(), fs_c.splitlines()
print("full_file_byte_identical:", fs_b == fs_c)
print("line_count BASE:", len(lines_b), "NEW_C:", len(lines_c))
print("differing_line_numbers:", [i+1 for i in range(max(len(lines_b), len(lines_c))) if lines_b[i] != lines_c[i]])
print("lines_38_to_end_identical:", lines_b[37:] == lines_c[37:])
print("lines_49_to_end_identical:", lines_b[48:] == lines_c[48:])
'
full_file_byte_identical: False
line_count BASE: 91 NEW_C: 91
differing_line_numbers: [15, 16, 37]
lines_38_to_end_identical: True
lines_49_to_end_identical: True
```

The whole file `packages/kernel/tests/fault-sweep.test.ts` is **not** byte-identical between `BASE`
(`41069e61...`) and `NEW_C` (`3c6049a4...`): lines `15–16` (header comment) and line `37` (`SUBSET`
gains `"!refused by the entry copy", `) differ. Both revisions have `91` lines, and lines `38–91`
(including both `test(...)` blocks starting at lines `49` and `78`) are byte-identical between
`BASE` and `NEW_C`.

## 5. Tests and rows `implementation-01.md` names for `HI-1..HI-6` and `HI01-CHK-01..10`

### Verification commands at `NEW_C` (`a80e11e07d3104df63967dba79a6bdb71dd8a70f`)

```text
$ python3 -c '
import json, subprocess, re, fnmatch

C = "a80e11e07d3104df63967dba79a6bdb71dd8a70f"
def show(p):
    return subprocess.check_output(["git", "show", f"{C}:{p}"], text=True)

spec = json.loads(show("docs/development/work/HOST-INPUT-01/verification.json"))

def checks_running(filepath):
    matches = []
    for chk in spec["checks"]:
        cid = chk["id"]
        if "argv" in chk:
            if any(filepath == a or a.endswith(filepath) for a in chk["argv"]):
                matches.append(cid)
            if cid == "kernel-sweeps" and filepath in ("packages/kernel/tests/sweep/fault-scenarios.ts", "packages/kernel/tests/sweep/fault-child.ts", "packages/kernel/tests/sweep/fault-oracle.ts"):
                matches.append(cid)
        if "catalog" in chk:
            for g in chk["catalog"].get("globs", []):
                if fnmatch.fnmatch(filepath, g):
                    matches.append(cid)
                    break
        if chk.get("operation") and chk.get("spec") == filepath:
            matches.append(cid)
    return matches

for f in [
    "packages/kernel/tests/host-input-cases.test.ts",
    "packages/kernel/tests/host-input-entries.test.ts",
    "packages/kernel/tests/host-input-guard.test.ts",
    "packages/kernel/tests/types/host-input-copies.ts",
    "packages/kernel/tests/admission-matrix.test.ts",
    "packages/kernel/tests/admission-policy.test.ts",
    "packages/kernel/tests/admission-consent.test.ts",
    "packages/kernel/tests/admission-record.test.ts",
    "packages/kernel/tests/admission-ablation.test.ts",
    "packages/kernel/tests/fault-oracle.test.ts",
    "packages/kernel/tests/contract-oracle.test.ts",
    "packages/kernel/tests/fault-sweep.test.ts",
    "packages/kernel/tests/sweep/fault-scenarios.ts",
    "docs/development/work/HOST-INPUT-01/host-input-map.test.ts",
    "tests/conformance/architecture/kernel-landing-zone.test.ts",
    "packages/kernel/tests/host-members.test.ts",
    "packages/kernel/tests/ambient-reads.test.ts",
    "packages/kernel/tests/canonical-intrinsics.test.ts",
    "packages/kernel/tests/control-commits.test.ts",
    "packages/kernel/tests/effects-surface.test.ts",
]:
    exists = subprocess.run(["git", "cat-file", "-e", f"{C}:{f}"]).returncode == 0
    print(f"{f} | exists={exists} | checks={checks_running(f)}")
'
packages/kernel/tests/host-input-cases.test.ts | exists=True | checks=['repository-tests', 'host-input-tests']
packages/kernel/tests/host-input-entries.test.ts | exists=True | checks=['repository-tests', 'host-input-tests']
packages/kernel/tests/host-input-guard.test.ts | exists=True | checks=['repository-tests', 'host-input-tests']
packages/kernel/tests/types/host-input-copies.ts | exists=True | checks=[]
packages/kernel/tests/admission-matrix.test.ts | exists=True | checks=['repository-tests', 'k22b-admission-tests']
packages/kernel/tests/admission-policy.test.ts | exists=True | checks=['repository-tests', 'k22b-admission-tests']
packages/kernel/tests/admission-consent.test.ts | exists=True | checks=['repository-tests', 'k22b-admission-tests']
packages/kernel/tests/admission-record.test.ts | exists=True | checks=['repository-tests', 'k22b-admission-tests']
packages/kernel/tests/admission-ablation.test.ts | exists=True | checks=['repository-tests', 'k22b-admission-tests']
packages/kernel/tests/fault-oracle.test.ts | exists=True | checks=['repository-tests', 'k22b-admission-tests']
packages/kernel/tests/contract-oracle.test.ts | exists=True | checks=['repository-tests', 'k22a-contract-tests']
packages/kernel/tests/fault-sweep.test.ts | exists=True | checks=['repository-tests', 'host-input-tests']
packages/kernel/tests/sweep/fault-scenarios.ts | exists=True | checks=['kernel-sweeps']
docs/development/work/HOST-INPUT-01/host-input-map.test.ts | exists=True | checks=['host-input-map']
tests/conformance/architecture/kernel-landing-zone.test.ts | exists=True | checks=['repository-tests', 'k22a-contract-tests', 'k22b-admission-tests', 'host-input-tests']
packages/kernel/tests/host-members.test.ts | exists=True | checks=['repository-tests', 'host-input-tests']
packages/kernel/tests/ambient-reads.test.ts | exists=True | checks=['repository-tests', 'host-input-tests']
packages/kernel/tests/canonical-intrinsics.test.ts | exists=True | checks=['repository-tests', 'host-input-tests']
packages/kernel/tests/control-commits.test.ts | exists=True | checks=['repository-tests', 'host-input-tests']
packages/kernel/tests/effects-surface.test.ts | exists=True | checks=['repository-tests', 'k21-effect-tests', 'k22a-contract-tests', 'k22b-admission-tests', 'host-input-tests']
```

Additional path, manifest, and runner checks at `NEW_C`:

```text
$ git cat-file -e a80e11e07d3104df63967dba79a6bdb71dd8a70f:packages/kernel/types/host-input-copies.ts; echo "exit=$?"
fatal: path 'packages/kernel/types/host-input-copies.ts' does not exist in 'a80e11e07d3104df63967dba79a6bdb71dd8a70f'
exit=128
```

(Line 69 of `implementation-01.md` writes `packages/kernel/types/host-input-copies.ts`; the file
present at `NEW_C` is `packages/kernel/tests/types/host-input-copies.ts`, containing `32`
`// @ts-expect-error` directives, compiled by `packages/kernel/tests/host-input-guard.test.ts` and
matched by `tsconfig.json`'s `packages/**/*.ts` include in `typecheck`.)

- `packages/kernel/tests/host-input-cases.json` holds `70` rows across prefixes
  `["HI3-", "C01-", "C02-", "C03-", "TK-", "OUT-", "ATTR-", "C07-"]`. Every row ran and passed in CI
  `host-input-tests` (`packages/kernel/tests/host-input-cases.test.ts`, plus the executed-set guard
  test). `host-input-runs.ts` imports `../src/index.ts` and `./effects-kit.ts` directly (not
  `binding-facade.ts`).
- `packages/kernel/tests/admission-cases.json` holds `248` rows (`240` at `PREV_C` + `8` new
  `PG-SHAPE.*` rows; `25` rows changed: `15` `*-K*` rows, `8` `CS-NS-*` rows, `ABL-B15`, `ABL-B16`).
  Every row belongs to one of the five `admission-*.test.ts` files (`RV-`/`DE-`: `91`, `PG-`: `61`,
  `CS-`/`WD-`: `41`, `AD-`/`CI-`: `39`, `ABL-`: `16`), all run by `repository-tests` and
  `k22b-admission-tests`. `admission-runs.ts` imports `./effects-kit.ts` directly (not
  `binding-facade.ts`).
- `packages/kernel/tests/host-input-map.json` lists `52` files (`0` missing at `NEW_C`) and `2`
  manifests (`admission-cases.json`: `33` rows; `sweep/fault-scenarios.ts`: `4` rows).

### Criteria `HI-1..HI-6` (`implementation-01.md` §§Changes, The K2.2b defect, Assessment)

| ID | Tests / rows / files named in `implementation-01.md` | Exists at `NEW_C` | File(s) & `SPEC` check(s) running them |
|---|---|---|---|
| `HI-1` | Static rules `R1`/`R2` (`HI-5: the unmodified source satisfies every entry rule`, `MF-1a`..`MF-8` fixtures in `host-input-guard.test.ts`), reflection table (4 tests in `host-input-entries.test.ts`: 22 entries numbered 1..22, `ExecutionCoordinator.prototype` own keys, facade own keys, exported copiers & parameter roles), branded copy type fixtures (`packages/kernel/tests/types/host-input-copies.ts`, 32 `@ts-expect-error` directives; note report line 69 spells path `packages/kernel/types/host-input-copies.ts`). | Yes (except literal path spelling on report line 69; actual file is `packages/kernel/tests/types/host-input-copies.ts`). | `packages/kernel/tests/host-input-guard.test.ts` & `packages/kernel/tests/host-input-entries.test.ts` (`repository-tests`, `host-input-tests`); `packages/kernel/tests/types/host-input-copies.ts` compiled by `host-input-guard.test.ts` and `typecheck`. |
| `HI-2` | `C01-*` (10 rows), `C02-*` (10 rows), `C07-*` (27 rows) in `host-input-cases.json`; `PG-SHAPE.*` (30 total rows, incl. 8 new rows led by K2.2b defect row `PG-SHAPE.accounts-inherited`) in `admission-cases.json`. | Yes — all 47 `host-input-cases.json` rows and all 30 `PG-SHAPE.*` rows exist at `NEW_C` and passed in CI `verify.json`. | `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`); `packages/kernel/tests/admission-policy.test.ts` (`repository-tests`, `k22b-admission-tests`). |
| `HI-3` | 12 `HI3-*` rows in `host-input-cases.json`: `HI3-consent-{frozen,literal,class,getter,proxy,inherited}` and `HI3-withdraw-{frozen,literal,class,getter,proxy,inherited}`. | Yes — all 12 rows exist at `NEW_C` and passed in CI `verify.json`. | `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`). |
| `HI-4` | Old→new test map (`packages/kernel/tests/host-input-map.json`, 52 files; checked by 3 tests in `docs/development/work/HOST-INPUT-01/host-input-map.test.ts`), `host-input-cases.json` rows tagged `HI-4/*` (`C02-*` 9 rows, `C03-*` 5 rows, `C07-stale-plain-key`, `C07-diagnostic-proxy`, `C07-function-bound`, `C07-plain-odd`), converted test files listed in the map, and Packet verify suites (`repository-tests`: 5,929 tests). | Yes — `host-input-map.json`, all 52 listed paths, `host-input-map.test.ts` (3 tests), and all named rows exist at `NEW_C`. | `docs/development/work/HOST-INPUT-01/host-input-map.test.ts` (`host-input-map`); `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`); all converted `*.test.ts` (`repository-tests`; 3 Python files in `tests/tooling/` run by `tool-tests`). |
| `HI-5` | `checkEntryCopies` (`R1`–`R5`, `R2b`, `R3b`) with 13 fixtures `MF-1a`, `MF-1b`, `MF-1c`, `MF-1d` (positive control), `MF-1e`, `MF-2`, `MF-3`, `MF-3b`, `MF-4`, `MF-5`, `MF-6`, `MF-7`, `MF-8` + `HI-5 brand` + `HI-5 brand-removal mutant` in `host-input-guard.test.ts`; retired ablations `ABL-B15` (`caught-by=MF-1e`) and `ABL-B16` (`caught-by=MF-1b`) + `"HOST-INPUT-01: each retired ablation is caught by an R1 must-fail fixture on the same actor"` in `admission-ablation.test.ts`. | Yes — all 16 tests in `host-input-guard.test.ts`, `ABL-B15`, `ABL-B16`, and the retired-ablation mapping test exist at `NEW_C` and passed in CI `verify.json`. | `packages/kernel/tests/host-input-guard.test.ts` (`repository-tests`, `host-input-tests`); `packages/kernel/tests/admission-ablation.test.ts` (`repository-tests`, `k22b-admission-tests`). |
| `HI-6` | Records: `docs/development/002-implemented-kernel-baseline.md`, `docs/development/017-known-limitations.md` (`L-59`–`L-61` added; `L-09`, `L-11`, `L-53`, `L-58` updated), `docs/development/kernel-ownership.md` (27 files), `mental-model/concepts/values.md`, `mental-model/sources.md`, `mental-model/roadmap.md`, `mental-model/mechanisms/authority.md`, `mental-model/mechanisms/execution-cycle.md`; test file `tests/conformance/architecture/kernel-landing-zone.test.ts` (27 files). | Yes — all 9 files and all cited `017` entries exist at `NEW_C`. | Documentation files are not executed tests (`builder-docs` checks builder docs); `tests/conformance/architecture/kernel-landing-zone.test.ts` runs in `repository-tests`, `k22a-contract-tests`, `k22b-admission-tests` and `host-input-tests`. |

### Design-check findings `HI01-CHK-01..10` (`implementation-01.md` §Each finding's closure)

| Finding | Tests / rows named in `implementation-01.md` | Exists at `NEW_C` | File(s) & `SPEC` check(s) running them |
|---|---|---|---|
| `HI01-CHK-01` | 10 `C01-*` rows: `C01-options-callable-proxy`, `C01-available-revoked-proxy`, `C01-available-array-proxy`, `C01-initial-callable-proxy`, `C01-caller-proxy-prototype`, `C01-caller-proxy-prototype-all-own`, `C01-setter-only`, `C01-hole-counting-getter`, `C01-dense-proxy-prototype-list`, `C01-vm-global`. | Yes — all 10 rows exist in `host-input-cases.json` and passed in CI. | `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`). |
| `HI01-CHK-02` | 10 `C02-*` rows: `C02-available-array`, `C02-available-empty`, `C02-available-own-undefined`, `C02-available-bad-roots`, `C02-available-malformed-bytes`, `C02-initial-function`, `C02-initial-null`, `C02-payload-proxy`, `C02-authority-proxy`, `C02-bytes-owned`. | Yes — all 10 rows exist in `host-input-cases.json` and passed in CI. | `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`). |
| `HI01-CHK-03` | 8 new `PG-SHAPE.*` rows: `PG-SHAPE.accounts-inherited`, `PG-SHAPE.consent-inherited-getter`, `PG-SHAPE.proxy-prototype`, `PG-SHAPE.extra-key-invalid-kind`, `PG-SHAPE.accounts-hole`, `PG-SHAPE.accounts-accessor-element`, `PG-SHAPE.revisions-proxy`, `PG-SHAPE.kind-before-accounts-proxy`; plus 5 `C03-*` rows: `C03-remove-scope-proxy`, `C03-remove-scope-number`, `C03-remove-ruleId-object`, `C03-inspect-scope-proxy`, `C03-inspect-scope-surrogate`. | Yes — all 8 `PG-SHAPE.*` rows in `admission-cases.json` and all 5 `C03-*` rows in `host-input-cases.json` exist and passed in CI. | `packages/kernel/tests/admission-policy.test.ts` (`repository-tests`, `k22b-admission-tests`); `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`). |
| `HI01-CHK-04` | `R1`–`R5`/`R2b`/`R3b` with `MF-1a`..`MF-8` (13 fixtures), `HI-5 brand`, `HI-5 brand-removal mutant` over `packages/kernel/tests/types/host-input-copies.ts`; 4 reflection tests in `host-input-entries.test.ts`; `ABL-B15` -> `MF-1e` and `ABL-B16` -> `MF-1b` in `admission-ablation.test.ts`. | Yes — all exist at `NEW_C` and passed in CI. | `packages/kernel/tests/host-input-guard.test.ts` & `packages/kernel/tests/host-input-entries.test.ts` (`repository-tests`, `host-input-tests`); `packages/kernel/tests/admission-ablation.test.ts` (`repository-tests`, `k22b-admission-tests`). |
| `HI01-CHK-05` | 6 rows: `TK-HOLD-NS`, `TK-REQ-MUT`, `OUT-ID-SCOPES`, `OUT-NS-LATE-GETTER`, `OUT-NS-LATE-CLOCK`, `ATTR-LATE`. | Yes — all 6 rows exist in `host-input-cases.json` and passed in CI. | `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`). |
| `HI01-CHK-06` | Eager copy in `packages/kernel/tests/binding-facade.ts`; direct core rows (`host-input-cases.test.ts` via `host-input-runs.ts` -> `../src/index.ts`, `admission-*.test.ts` via `admission-runs.ts` -> `effects-kit.ts` -> `../src/index.ts`); mapped conversions in `host-input-map.json` / `host-input-map.test.ts`. | Yes — `binding-facade.ts`, direct core runners, and map check exist at `NEW_C`. | `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`); facade-consuming Kernel suites (`repository-tests`); `docs/development/work/HOST-INPUT-01/host-input-map.test.ts` (`host-input-map`). |
| `HI01-CHK-07` | 27 `C07-*` rows: `C07-proxy-request-{visible,hidden,missing,powerless}`, `C07-first-argument`, `C07-first-member`, `C07-stale-proxy-key`, `C07-stale-plain-key`, `C07-diagnostic-proxy`, `C07-function-bound`, `C07-fire-proxy`, `C07-fire-accessor`, `C07-visible-proxy`, `C07-ns-{missing,number,null,create-number}`, `C07-primitive-caller`, `C07-scopes-{missing,string,element}`, `C07-unused-power`, `C07-own-undefined-power`, `C07-approve-scopes-element`, `C07-approve-scopes-on-caller`, `C07-visible-no-scopes`, `C07-plain-odd`. | Yes — all 27 rows exist in `host-input-cases.json` and passed in CI. | `packages/kernel/tests/host-input-cases.test.ts` (`repository-tests`, `host-input-tests`). |
| `HI01-CHK-08` | `copyRefused` and its 7 negative controls in `fault-oracle.test.ts` (`describe("HOST-INPUT-01: a copy refusal is its declared refusal and the no-call state")`); 4 entry-copy refusal scenarios in `sweep/fault-scenarios.ts`; facade decisions in `C07-*` and `PG-SHAPE.*` (plus `oracle-controls.json` `test_count=373` checked by `oracle-census`). | Yes — all 7 tests in `fault-oracle.test.ts`, all 4 scenarios in `sweep/fault-scenarios.ts`, `C07-*`, and `PG-SHAPE.*` exist at `NEW_C` and passed in CI. | `packages/kernel/tests/fault-oracle.test.ts` (`repository-tests`, `k22b-admission-tests`); `packages/kernel/tests/sweep/fault-scenarios.ts` (`kernel-sweeps`; `fault-oracle.test.ts` also runs `--inventory-only` and `report: refused by the entry copy`); `host-input-cases.test.ts` (`repository-tests`, `host-input-tests`); `admission-policy.test.ts` (`repository-tests`, `k22b-admission-tests`); `oracle-census`. |
| `HI01-CHK-09` | `host-input-map.json` (52 files) + `docs/development/work/HOST-INPUT-01/host-input-map.test.ts` (3 tests); remapped DEC-9 and zone-inventory anchors (`control-commits.test.ts`, `ambient-reads.test.ts`, `canonical-intrinsics.ts`, `state-plans.test.ts`, `zone-inventory.ts`); plain counterparts in converted tests (`creation.test.ts`, `dispatch.test.ts`, `ingress.test.ts`, `receipts.test.ts`, `recovery-ambient.test.ts`, `review-11-probes.test.ts`, `control-observation.test.ts`, `origin-regressions.test.ts`, `whole-view-ambient.test.ts`, `host-members.test.ts`, `byte-consumers.test.ts`, `cancellation.test.ts`, `refusal-diagnostics-fixture.ts`, `waits-timers.test.ts`). | Yes — all named files and map entries exist at `NEW_C`. | `docs/development/work/HOST-INPUT-01/host-input-map.test.ts` (`host-input-map`); `control-commits.test.ts`, `ambient-reads.test.ts`, `canonical-intrinsics.test.ts`, `host-members.test.ts` (`repository-tests`, `host-input-tests`); remaining `packages/kernel/tests/*.test.ts` (`repository-tests`). |
| `HI01-CHK-10` | Records `002-implemented-kernel-baseline.md` (manifest count `248`, bounds `S` and `P` for `attemptEffect` and `addPolicyRule`), `017-known-limitations.md` (`L-09`, `L-11`, `L-53`, `L-58`–`L-61`), `kernel-ownership.md`, Layer-3 docs (`values.md`, `sources.md`, `roadmap.md`, `authority.md`, `execution-cycle.md`), `tests/conformance/architecture/kernel-landing-zone.test.ts` (27 files), `admission-cases.json` (248 rows). | Yes — all files and cited values exist at `NEW_C`. | `tests/conformance/architecture/kernel-landing-zone.test.ts` (`repository-tests`, `k22a-contract-tests`, `k22b-admission-tests`, `host-input-tests`); `admission-*.test.ts` (`repository-tests`, `k22b-admission-tests`); doc files are non-executed records. |

## 6. EXTRA items

### (a) Four entry-copy refusal scenarios and `packages/kernel/tests/fault-sweep.test.ts`

Recorded in full in Section 4 above:

- All four entry-copy refusal scenarios — including `report: refused by the entry copy, an inherited member` and `takeover: refused by the entry copy, a Proxy request` (along with `outcome:` and `recover:`) — ran and passed in `npm run test:kernel-sweeps` (`104` scenarios, `29,724` runs, `0` violations).
- `packages/kernel/tests/fault-sweep.test.ts` is **not** byte-identical as a whole file between `BASE` (`41069e6126ee7ee96c7ab06719a9cf674d9ca550`) and `NEW_C` (`3c6049a41191e45d9a73a5507e34d29ad5b25e75`): lines `15–16` (header comment) and line `37` (`SUBSET` gains `"!refused by the entry copy", `) changed. Lines `38–91` (including the two `test(...)` declarations at lines `49` and `78`) are byte-identical at the same line numbers (`91` lines total in both).

### (b) Owner choice 03 complete-origin members: `not_held` readings and old vs. new test text

#### Extraction command (`tests/fixtures/packet-tools/adoption.json` at `NEW_C`)

```text
$ python3 -c '
import json, subprocess
C = "a80e11e07d3104df63967dba79a6bdb71dd8a70f"
a = json.loads(subprocess.check_output(["git", "show", f"{C}:tests/fixtures/packet-tools/adoption.json"], text=True))
keys = {
    "packages/kernel/tests/recovery-ambient.test.ts:340:7",
    "packages/kernel/tests/review-11-probes.test.ts:28:5",
}
for i, e in enumerate(a["holds"]["register"]["entries"]):
    if e["key"] in keys:
        print(f"ENTRY[{i}]:")
        print(json.dumps(e, indent=2))
'
```

#### Member 1: `artifact-9252c2392294fb63ec0df4ed` (`packages/kernel/tests/recovery-ambient.test.ts`)

- Origin closure link: `target.recovery-ambient.327.7.b2dae76319e5` (member `packages/kernel/tests/recovery-ambient.test.ts:327:7@b2dae76319e5`, declaration line `340` col `7`, relation `authorized_replacement` citing `docs/development/work/HOST-INPUT-01/owner-choice-02.md`).
- **`not_held` reading (`.holds.register.entries[696]`):**

```json
{
  "key": "packages/kernel/tests/recovery-ambient.test.ts:340:7",
  "matched": [
    "V-ENV",
    "re-prototyped-built-in"
  ],
  "classification": "not_held",
  "claim": "V-ENV",
  "reason": "HOST-INPUT-01 per-entry reading of a converted leaf of a complete origin that a member target names (owner choice 02, owner's answer of 2026-12-13; design 01 §8.9).",
  "reading": {
    "facts": "Detector sites: binding-facade.ts load-time captures of intrinsics (Object.getOwnPropertyDescriptor, Reflect.ownKeys/get/apply, Array.isArray, Object.create, Object.getPrototypeOf/setPrototypeOf/defineProperty, Object.prototype.hasOwnProperty, WeakSet and TextEncoder methods) and their uses in its eager copy (design 01 §8.6), and 1 in harness.ts (an Error construction); and 8 in recovery-ambient.test.ts: the leaf's own install, read and restore of counting accessors on Object.prototype for every record field name (341-357), and the file's helpers (an accessor on a fresh request object, 190; frozen-record and own-key checks, 243-244). The leaf runs in one realm and deliberately installs those intrinsic members around the Kernel call, from test code and never from Kernel code: its subject is ambient prototype state. It asserts a core decision: no Kernel read reaches any inherited record field, and each transition retains its intended records; a request getter that would install during observation is refused at entry before it runs (HOST-INPUT-01). That decision falls under the released V-ENV core claim (BINDING-01 hold release 01) and does not rest on the SDK wrapper (017 L-01).",
    "claim": "V-ENV"
  }
}
```

- **Linked target `discrimination.reading` (`target.recovery-ambient.327.7.b2dae76319e5`):**

```text
HOST-INPUT-01 (design 01 §4, owner choice 02): the member's leaf, converted. Counting accessors for every record field name are installed on Object.prototype as residue before the call and removed after it; no Kernel read reaches any of them, and the transition retains its intended records (K12C1-R9-HISTORY-01's oracle, unchanged). In the converted arm a request getter that would install during observation is refused at entry before it runs, with nothing recorded. The cited assertions are the zero-read count and the installed flag; the intended-records check (assertIntended, whose call text is shared with another test) runs after them in the same leaf.
```

- **Old text at `BASE` (`git show a710f9c7...:packages/kernel/tests/recovery-ambient.test.ts`, lines 325–367):**

```ts
describe("K12C1-R9-HISTORY-01 no record field name is answered by Object.prototype", () => {
  for (const transition of TRANSITIONS) {
    for (const timing of ["during observation", "left behind as residue"] as const) {
      test(`${transition}: counting inherited accessors ${timing}`, () => {
        const saved = RECORD_FIELD_NAMES.map((name) => [name, Object.getOwnPropertyDescriptor(Object.prototype, name)] as const);
        let reads = 0;
        const installAll = (): void => {
          for (const name of RECORD_FIELD_NAMES) {
            const descriptor = Object.create(null) as PropertyDescriptor;
            descriptor.configurable = true;
            descriptor.get = (): unknown => {
              reads += 1;
              return 999;
            };
            Object.defineProperty(Object.prototype, name, descriptor);
          }
        };
        const removeAll = (): void => {
          for (const [name, descriptor] of saved) {
            if (descriptor === undefined) delete (Object.prototype as Record<string, unknown>)[name];
            else Object.defineProperty(Object.prototype, name, descriptor);
          }
        };
        let installed = false;
        const row = drive(transition, `every-field/${timing}`, {
          ...(timing === "during observation"
            ? { duringObservation: () => {
                if (!installed) installAll();
                installed = true;
              } }
            : { beforeCall: () => {
                installAll();
                installed = true;
              } }),
          cleanup: removeAll,
        });
        assert.ok(installed, "the pollution was really installed");
        assert.equal(reads, 0, "no Kernel read reached any inherited record field");
        assertIntended(transition, row);
      });
    }
  }
});
```

- **New text at `NEW_C` (`git show a80e11e0...:packages/kernel/tests/recovery-ambient.test.ts`, lines 337–402):**

```ts
describe("K12C1-R9-HISTORY-01 no record field name is answered by Object.prototype", () => {
  for (const transition of TRANSITIONS) {
    for (const timing of ["during observation", "left behind as residue"] as const) {
      test(`${transition}: counting inherited accessors ${timing}`, () => {
        const saved = RECORD_FIELD_NAMES.map((name) => [name, Object.getOwnPropertyDescriptor(Object.prototype, name)] as const);
        let reads = 0;
        const installAll = (): void => {
          for (const name of RECORD_FIELD_NAMES) {
            const descriptor = Object.create(null) as PropertyDescriptor;
            descriptor.configurable = true;
            descriptor.get = (): unknown => {
              reads += 1;
              return 999;
            };
            Object.defineProperty(Object.prototype, name, descriptor);
          }
        };
        const removeAll = (): void => {
          for (const [name, descriptor] of saved) {
            if (descriptor === undefined) delete (Object.prototype as Record<string, unknown>)[name];
            else Object.defineProperty(Object.prototype, name, descriptor);
          }
        };
        let installed = false;
        const refused = timing === "during observation" && transition !== "outcome-end";
        const row = drive(transition, `every-field/${timing}`, {
          ...(timing === "during observation"
            ? { duringObservation: () => {
                if (!installed) installAll();
                installed = true;
              } }
            : { beforeCall: () => {
                installAll();
                installed = true;
              } }),
          cleanup: removeAll,
        });
        assert.equal(reads, 0, "no Kernel read reached any inherited record field");
        if (refused) {
          // HOST-INPUT-01: the request getter that would install is refused before it runs.
          assert.equal(installed, false, "the request getter never ran");
          assertRefused(transition, row);
          return;
        }
        assert.ok(installed, "the pollution was really installed");
        assertIntended(transition, row);
      });
    }
  }
});

/** HOST-INPUT-01: the §2.4 answer for a control request's getter, with nothing recorded. */
function assertRefused(transition: Transition, row: Row): void {
  const parameter = transition === "protocol-enter" ? "report" : "request";
  assert.equal(row.thrown, undefined);
  assert.deepEqual(row.answer, {
    ok: false,
    error: {
      classification: "malformed_value",
      reason: `host input ${parameter}.activationId is an accessor; the Kernel accepts plain data only`,
      position: 0,
      executionId: null,
    },
  });
  assert.deepEqual(row.after, row.before, "nothing is recorded");
}
```

(In `drive(...)` of the same file, lines 171–182 at `NEW_C` also changed so that `request` uses a
plain `activationId: open.activationId` data property when `hooks.duringObservation === undefined`
and a getter only when `hooks.duringObservation !== undefined`.)

#### Member 2: `artifact-1a82f8f5670f7437573c1084` (`packages/kernel/tests/review-11-probes.test.ts`)

- Origin closure link: `target.review-11-probes.24.5.658b03273f8c` (member `packages/kernel/tests/review-11-probes.test.ts:24:5@658b03273f8c`, declaration line `28` col `5`, relation `authorized_replacement` citing `docs/development/work/HOST-INPUT-01/owner-choice-02.md`).
- **`not_held` reading (`.holds.register.entries[741]`):**

```json
{
  "key": "packages/kernel/tests/review-11-probes.test.ts:28:5",
  "matched": [
    "V-ENV",
    "re-prototyped-built-in"
  ],
  "classification": "not_held",
  "claim": "V-ENV",
  "reason": "HOST-INPUT-01 per-entry reading of a converted leaf of a complete origin that a member target names (owner choice 02, owner's answer of 2026-12-13; design 01 §8.9).",
  "reading": {
    "facts": "Detector sites: binding-facade.ts load-time captures of intrinsics (Object.getOwnPropertyDescriptor, Reflect.ownKeys/get/apply, Array.isArray, Object.create, Object.getPrototypeOf/setPrototypeOf/defineProperty, Object.prototype.hasOwnProperty, WeakSet and TextEncoder methods) and their uses in its eager copy (design 01 §8.6), and 1 in harness.ts (an Error construction); and 7 in review-11-probes.test.ts: the leaf's own save, install and restore of a counting resultingEpoch accessor on Object.prototype (38-48, 69, 80-81). The leaf runs in one realm and deliberately installs that intrinsic member between a plain report and inspection, from test code and never from Kernel code: its subject is ambient prototype state. It asserts a core decision: the review's report getter is refused at entry before it runs (HOST-INPUT-01), and inspection never reads the inherited accessor, throws or makes a nested decision. That decision falls under the released V-ENV core claim (BINDING-01 hold release 01) and does not rest on the SDK wrapper (017 L-01).",
    "claim": "V-ENV"
  }
}
```

- **Linked target `discrimination.reading` (`target.review-11-probes.24.5.658b03273f8c`):**

```text
HOST-INPUT-01 (design 01 §4, owner choice 02): the member's leaf, converted. The review's report getter is refused at entry before it runs, so it installs nothing and the view is unchanged. A plain report follows, then the inherited resultingEpoch accessor is installed before inspection, the window review 11 measured: the accessor never runs, inspection neither throws nor makes a nested decision, and the view is review 11's clean result (RUNNING, revision 0, two receipts, one entered record).
```

- **Old text at `BASE` (`git show a710f9c7...:packages/kernel/tests/review-11-probes.test.ts`, lines 22–80):**

```ts
describe("review 11: an inherited resultingEpoch installed during observation is never read by inspection", () => {
  for (const mode of ["count", "throw", "reenter"] as const) {
    test(`${mode}: no read, no exception, no nested decision; the view is review 11's clean result`, () => {
      const who = caller("review11", "tenant-a");
      const driver = recordingDriver();
      const kernel = new ExecutionCoordinator({ driver });
      const id = accepted(kernel.createExecution(who, createRequest())).executionId;
      const open = accepted(kernel.dispatch(who, id, { bound: 1 }));
      const complete = outcomeFor(id, open, { next: { step: "complete", result: { done: true } } });
      const grant = submissionFor(driver, open.activationId);
      let reads = 0;
      let nested: { ok: boolean } | undefined;
      const saved = Object.getOwnPropertyDescriptor(Object.prototype, "resultingEpoch");
      let answer: ReturnType<typeof kernel.inspect> | undefined;
      let error: string | undefined;
      try {
        accepted(
          kernel.reportProtocolFailure(who, id, {
            get activationId() {
              Object.defineProperty(Object.prototype, "resultingEpoch", {
                configurable: true,
                get() {
                  reads++;
                  if (mode === "throw") throw Error("reviewer inherited read");
                  if (mode === "reenter") {
                    delete (Object.prototype as Record<string, unknown>).resultingEpoch;
                    nested = kernel.submitOutcome(who, complete, grant);
                  }
                  return 777;
                },
              });
              return open.activationId;
            },
            writerEpoch: 1,
            diagnostic: "install ambient state",
          }),
        );
        try {
          answer = kernel.inspect(who, id);
        } catch (thrown) {
          error = (thrown as Error).message;
        }
      } finally {
        if (saved) Object.defineProperty(Object.prototype, "resultingEpoch", saved);
        else delete (Object.prototype as Record<string, unknown>).resultingEpoch;
      }
      const after = accepted(kernel.inspect(who, id));
      assert.equal(reads, 0, "the inherited accessor never ran");
      assert.equal(error, undefined);
      assert.equal(nested, undefined);
      assert.equal(answer?.ok === true ? answer.value.state : undefined, "RUNNING");
      assert.equal(after.state, "RUNNING");
      assert.equal(after.progressRevision, 0);
      assert.equal(after.receipts.length, 2);
      assert.deepEqual(after.recoveryHistory.map((record) => record.transition), ["entered"]);
      assert.deepEqual(answer?.ok === true ? answer.value : undefined, after, "inspection returned the retained state unchanged");
    });
  }
});
```

- **New text at `NEW_C` (`git show a80e11e0...:packages/kernel/tests/review-11-probes.test.ts`, lines 26–95):**

```ts
describe("review 11: an inherited resultingEpoch installed during observation is never read by inspection", () => {
  for (const mode of ["count", "throw", "reenter"] as const) {
    test(`${mode}: no read, no exception, no nested decision; the view is review 11's clean result`, () => {
      const who = caller("review11", "tenant-a");
      const driver = recordingDriver();
      const kernel = new ExecutionCoordinator({ driver });
      const id = accepted(kernel.createExecution(who, createRequest())).executionId;
      const open = accepted(kernel.dispatch(who, id, { bound: 1 }));
      const complete = outcomeFor(id, open, { next: { step: "complete", result: { done: true } } });
      const grant = submissionFor(driver, open.activationId);
      let reads = 0;
      let nested: { ok: boolean } | undefined;
      const saved = Object.getOwnPropertyDescriptor(Object.prototype, "resultingEpoch");
      let answer: ReturnType<typeof kernel.inspect> | undefined;
      let error: string | undefined;
      const install = (): void => {
              Object.defineProperty(Object.prototype, "resultingEpoch", {
                configurable: true,
                get() {
                  reads++;
                  if (mode === "throw") throw Error("reviewer inherited read");
                  if (mode === "reenter") {
                    delete (Object.prototype as Record<string, unknown>).resultingEpoch;
                    nested = kernel.submitOutcome(who, complete, grant);
                  }
                  return 777;
                },
              });
      };
      // The refusal row: the review's getter is refused before it can install anything.
      const before = accepted(kernel.inspect(who, id));
      let getterCalls = 0;
      const refusal = kernel.reportProtocolFailure(who, id, {
        get activationId() {
          getterCalls++;
          install();
          return open.activationId;
        },
        writerEpoch: 1,
        diagnostic: "install ambient state",
      });
      assert.deepEqual(refusal, { ok: false, error: { classification: "malformed_value", reason: "host input report.activationId is an accessor; the Kernel accepts plain data only", position: 0, executionId: null } });
      assert.equal(getterCalls, 0);
      assert.equal(Object.getOwnPropertyDescriptor(Object.prototype, "resultingEpoch"), saved, "nothing was installed");
      assert.deepEqual(accepted(kernel.inspect(who, id)), before);
      try {
        accepted(kernel.reportProtocolFailure(who, id, { activationId: open.activationId, writerEpoch: 1, diagnostic: "install ambient state" }));
        install();
        try {
          answer = kernel.inspect(who, id);
        } catch (thrown) {
          error = (thrown as Error).message;
        }
      } finally {
        if (saved) Object.defineProperty(Object.prototype, "resultingEpoch", saved);
        else delete (Object.prototype as Record<string, unknown>).resultingEpoch;
      }
      const after = accepted(kernel.inspect(who, id));
      assert.equal(reads, 0, "the inherited accessor never ran");
      assert.equal(error, undefined);
      assert.equal(nested, undefined);
      assert.equal(answer?.ok === true ? answer.value.state : undefined, "RUNNING");
      assert.equal(after.state, "RUNNING");
      assert.equal(after.progressRevision, 0);
      assert.equal(after.receipts.length, 2);
      assert.deepEqual(after.recoveryHistory.map((record) => record.transition), ["entered"]);
      assert.deepEqual(answer?.ok === true ? answer.value : undefined, after, "inspection returned the retained state unchanged");
    });
  }
});
```

### (c) Owner choice 04: C1 value-cost cases registering `RC-ELEMENT-READ` at `NEW_C`

```text
$ python3 -c '
import json, subprocess
C = "a80e11e07d3104df63967dba79a6bdb71dd8a70f"
vc = json.loads(subprocess.check_output(["git", "show", f"{C}:tests/fixtures/packet-tools/value-cost.json"], text=True))
for case in vc.get("cases", []):
    cid = case.get("id")
    if "c1" in str(cid).lower():
        muts = case.get("mutants", [])
        hits = [m.get("name") for m in muts if "RC-ELEMENT-READ" in json.dumps(m)]
        print(f"{cid} | mutant_count={len(muts)} | matches={hits}")
'
value-cost.c1.creation | mutant_count=14 | matches=['RC-ELEMENT-READ (C1: killed by the creation converted tests at B and at C)']
value-cost.c1.dispatch | mutant_count=2 | matches=[]
value-cost.c1.ingress | mutant_count=13 | matches=['RC-ELEMENT-READ (C1: killed by the ingress converted tests at B and at C)']
value-cost.c1.outcome-hostile | mutant_count=5 | matches=['RC-ELEMENT-READ (C1: killed by the outcome-hostile converted tests at B and at C)']
value-cost.c1.value-diagnostic-work | mutant_count=26 | matches=['RC-ELEMENT-READ (C1: killed by the value-diagnostic-work converted tests at B and at C)']
value-cost.c1.value-refusal-cost | mutant_count=29 | matches=['RC-ELEMENT-READ (C1: killed by the value-refusal-cost converted tests at B and at C)', 'RC-ELEMENT-READ-TWICE (C1: killed by the value-refusal-cost converted tests at B and at C)']
value-cost.c1.values | mutant_count=52 | matches=['RC-ELEMENT-READ (C1: killed by the values converted tests at B and at C)']
```

At `NEW_C` (`a80e11e0...`), **6** C1 value-cost cases still register `RC-ELEMENT-READ`
(`mutation-67598e7b97e00c3a134210920e8f76e007ff9bfc6082c87d86b7906b2a66719c`):

1. `value-cost.c1.creation`
2. `value-cost.c1.ingress`
3. `value-cost.c1.outcome-hostile`
4. `value-cost.c1.value-diagnostic-work`
5. `value-cost.c1.value-refusal-cost` (also registers `RC-ELEMENT-READ-TWICE`, `mutation-534742ae6a3647416f27a06f9996be9c66bea392c8916a9fa415d1329a918eda`)
6. `value-cost.c1.values`

`value-cost.c1.dispatch` no longer registers `RC-ELEMENT-READ` (2 mutants remain instead of 3); CI
`value-cost-mutants` reports `killed: 237` (vs. `238` at `BASE`).

### (d) Line counts of `tests/fixtures/packet-tools/adoption.json` changed in non-regeneration commits

```text
$ git log --numstat --format='COMMIT %H %s' a710f9c7b8f61ed6b4af31a639f1cdadc0460f78..0b37bb91125172d659d2cea1666ff09bd390acac -- tests/fixtures/packet-tools/adoption.json
COMMIT 13afae0916555774e7283e8890b621b8a6cc1204 HOST-INPUT-01: owner choice 03 (the adoption corpus during the build) and its limit list

5	0	tests/fixtures/packet-tools/adoption.json
COMMIT 7ae2d6236bc3e3e8ce9dbb8c431dae309ce35a48 HOST-INPUT-01: the listing target's input anchor is its whole Proxy statement

2	2	tests/fixtures/packet-tools/adoption.json
COMMIT 242f09fb699f6527b8912f20632ac228ccd2fa7c HOST-INPUT-01: recovery-ambient member target cites one-statement, unique anchors

3	7	tests/fixtures/packet-tools/adoption.json
COMMIT 42fb1a4e9f97e34a2fe6a6e444bd3659113d69f9 HOST-INPUT-01: adoption preserved table regenerated at c1973114

40	40	tests/fixtures/packet-tools/adoption.json
COMMIT d6c95fea073d330a3fbeb6d54531e7c212b3e42b HOST-INPUT-01: close the two complete origins whose leaves were converted; keep the fault-sweep pin

139	59	tests/fixtures/packet-tools/adoption.json
COMMIT 72311b3523120032e918316af9a60a4d13824790 HOST-INPUT-01: adoption preserved table regenerated at 63603f22

1150	1150	tests/fixtures/packet-tools/adoption.json
COMMIT 63603f22328ae8216d213cd9efc310d75479cfde HOST-INPUT-01: holds register recomputed at C (adoption corpus upkeep)

1101	630	tests/fixtures/packet-tools/adoption.json
COMMIT 1866455b86fe79f799c38d5360a2712e31b9142c HOST-INPUT-01: payload C (records, fault oracle, test map, registry upkeep, verification spec)

221	7500	tests/fixtures/packet-tools/adoption.json

$ git diff --numstat a710f9c7b8f61ed6b4af31a639f1cdadc0460f78..a80e11e07d3104df63967dba79a6bdb71dd8a70f -- tests/fixtures/packet-tools/adoption.json
2603	9330	tests/fixtures/packet-tools/adoption.json
```

(Zero commits touched `tests/fixtures/packet-tools/adoption.json` in `BASE..PREV_C` or in `NEW_C..NEW_H`.)

Commits in `BASE..NEW_H` that are **not** named regenerations (6 commits, chronological order):

| Commit | Subject | Added | Deleted | Total changed lines | Top-level keys changed |
|---|---|---:|---:|---:|---|
| `1866455b` | `HOST-INPUT-01: payload C (records, fault oracle, test map, registry upkeep, verification spec)` | 221 | 7,500 | 7,721 | `families`, `origins`, `suite_targets` |
| `63603f22` | `HOST-INPUT-01: holds register recomputed at C (adoption corpus upkeep)` | 1,101 | 630 | 1,731 | `holds`, `suite_targets` |
| `d6c95fea` | `HOST-INPUT-01: close the two complete origins whose leaves were converted; keep the fault-sweep pin` | 139 | 59 | 198 | `counterexamples`, `holds`, `origins`, `suite_targets` |
| `242f09fb` | `HOST-INPUT-01: recovery-ambient member target cites one-statement, unique anchors` | 3 | 7 | 10 | `suite_targets` |
| `7ae2d623` | `HOST-INPUT-01: the listing target's input anchor is its whole Proxy statement` | 2 | 2 | 4 | `suite_targets` |
| `13afae09` | `HOST-INPUT-01: owner choice 03 (the adoption corpus during the build) and its limit list` | 5 | 0 | 5 | `transferred` |
| **Sum (6 non-regeneration commits)** | | **1,471** | **8,198** | **9,669** | |

For reference, the two commits named as regenerations (both changing only the top-level `preserved`
key) are `72311b35` (`+1,150 / -1,150`) and `42fb1a4e` (`+40 / -40`), summing to `+1,190 / -1,190`
(`2,380` total changed lines); the combined net diff `BASE..NEW_C` is `+2,603 / -9,330` (`11,933`
total changed lines, net `-6,727`).
