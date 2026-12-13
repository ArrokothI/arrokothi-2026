# K2.2b review B-03: collected facts

- **Product:** Google Antigravity
- **Model:** Gemini 4 Neon
- **Effort setting:** XHigh (`1.00`)
- **Date:** 2026-12-12 (local) / 2026-12-13 (UTC)

This file gathers facts for review B-03 of packet K2.2b. It gives no verdict, no severities and no
fixes. Each fact includes the exact command run and its output (trimmed where long, keeping the
decisive lines).

| Name | Value |
|---|---|
| Packet / Review | `K2.2b` / `B-03` |
| `PREV_C` (`C2`) | `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd` |
| `BASE` (owner choice B-03) | `7575e25f17e32c06e03d022218805be698ff7661` |
| `NEW_C` (`C3`) | `c430333028732c2a11ff0f1ee076de0a8686e21a` |
| Prompt `NEW_H` (as given) | `45575331a61b97aca08a4c3aa6231aa12904550` (39 hex chars; not a valid Git object — missing leading `5`) |
| Resolved `NEW_H` (`H3`, tip of `claude/k2.2b` & `origin/claude/k2.2b`) | `545575331a61b97aca08a4c3aa6231aa12904550` |
| Packet verify run | [49040030040](https://github.com/ArrokothI/arrokothi/actions/runs/49040030040) |
| Branch / Spec | `claude/k2.2b` / `docs/development/work/K2.2/verification-b.json` |
| Report | `docs/development/work/K2.2/implementation-b-03.md` |

- **Sources read at resolved `NEW_H` (`54557533...`):** [owner-choice-b-03.md](../owner-choice-b-03.md)
  (newest `owner-choice-*.md` in `docs/development/work/K2.2`), [implementation-b-03.md](../implementation-b-03.md),
  [brief-03.md](../review-b-02/brief-03.md), [controls.mjs](../review-b-02/controls.mjs) and
  [verification-b.json](../verification-b.json).
- **Environment:** local checkout `/Users/rex-shih/Documents/ArrokothI/arrokothi`, Darwin arm64,
  Node `v26.10.0` from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, Python 3.14.6.
  No extra clones were made. Nothing under `~/.claude/projects` was read.

## 1. Ancestry and the `NEW_C..NEW_H` file list

### `NEW_H` resolution

The prompt supplied `NEW_H = 45575331a61b97aca08a4c3aa6231aa12904550` (39 characters), which Git
rejected. Both `claude/k2.2b` and `origin/claude/k2.2b` point to the 40-character SHA
`545575331a61b97aca08a4c3aa6231aa12904550` (the same 39 characters with a leading `5`), which is
also `workflow_run.head_sha` of Packet verify run `49040030040` (Section 3). All `NEW_H` checks
below use `545575331a61b97aca08a4c3aa6231aa12904550`.

```text
$ git rev-parse --verify 45575331a61b97aca08a4c3aa6231aa12904550 ; echo "raw_NEW_H_exit=$?"
fatal: Needed a single revision
raw_NEW_H_exit=128

$ git rev-parse claude/k2.2b origin/claude/k2.2b
545575331a61b97aca08a4c3aa6231aa12904550
545575331a61b97aca08a4c3aa6231aa12904550

$ git rev-parse --verify 545575331a61b97aca08a4c3aa6231aa12904550 ; echo "resolved_NEW_H_exit=$?"
545575331a61b97aca08a4c3aa6231aa12904550
resolved_NEW_H_exit=0
```

### Ancestry and `NEW_C..NEW_H` diff

```text
$ git merge-base --is-ancestor 7575e25f17e32c06e03d022218805be698ff7661 c430333028732c2a11ff0f1ee076de0a8686e21a ; echo "BASE_to_NEW_C=$?"
BASE_to_NEW_C=0

$ git merge-base --is-ancestor c430333028732c2a11ff0f1ee076de0a8686e21a 545575331a61b97aca08a4c3aa6231aa12904550 ; echo "NEW_C_to_NEW_H=$?"
NEW_C_to_NEW_H=0

$ git merge-base --is-ancestor d05f1b00aa9be360f5b4e199f0e8f02b95774dbd c430333028732c2a11ff0f1ee076de0a8686e21a ; echo "PREV_C_to_NEW_C=$?"
PREV_C_to_NEW_C=0

$ git rev-list --count c430333028732c2a11ff0f1ee076de0a8686e21a..545575331a61b97aca08a4c3aa6231aa12904550
1

$ git log --oneline c430333028732c2a11ff0f1ee076de0a8686e21a..545575331a61b97aca08a4c3aa6231aa12904550
54557533 (HEAD -> claude/k2.2b, origin/claude/k2.2b) K2.2b: hand off round 3 for independent bounded review

$ git diff --name-status c430333028732c2a11ff0f1ee076de0a8686e21a 545575331a61b97aca08a4c3aa6231aa12904550
M	docs/development/007-work-packets.md
A	docs/development/work/K2.2/implementation-b-03.md

$ git diff --stat c430333028732c2a11ff0f1ee076de0a8686e21a 545575331a61b97aca08a4c3aa6231aa12904550
 docs/development/007-work-packets.md              |   2 +-
 docs/development/work/K2.2/implementation-b-03.md | 134 ++++++++++++++++++++++
 2 files changed, 135 insertions(+), 1 deletion(-)

$ git diff -U0 c430333028732c2a11ff0f1ee076de0a8686e21a 545575331a61b97aca08a4c3aa6231aa12904550 -- docs/development/007-work-packets.md
diff --git a/docs/development/007-work-packets.md b/docs/development/007-work-packets.md
index ebe06f66..9e6b2c66 100644
--- a/docs/development/007-work-packets.md
+++ b/docs/development/007-work-packets.md
@@ -746 +746 @@ there is no second editable “done” checkbox in 001.
-| K2.2b | WAITING_FOR_REVIEW | ... Payload C `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd` awaits [Packet verify](work/K2.2/verification-b.json) and independent bounded review B-02 by a fresh Claude session. [017](017-known-limitations.md) L-46 to L-58 apply. No acceptance or successor release. |
+| K2.2b | WAITING_FOR_REVIEW | ... C2 `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd` passed Packet verify (49015516762). [Review B-02](work/K2.2/review-b-02.md) closed the eight findings and returned CHANGES REQUIRED for K22B-R02-01. [Owner choice B-03](work/K2.2/owner-choice-b-03.md) selected option (a). [Implementation B-03](work/K2.2/implementation-b-03.md) adds five schedules and two ablations after manifest `59d21bd9`, with production unchanged. C3 `c430333028732c2a11ff0f1ee076de0a8686e21a` awaits [Packet verify](work/K2.2/verification-b.json) and independent bounded review B-03. [017](017-known-limitations.md) L-46 to L-58 apply. No acceptance or successor release. |
```

`BASE` is an ancestor of `NEW_C`, `NEW_C` is an ancestor of resolved `NEW_H` (1 commit), and
`NEW_C..NEW_H` changes only two files: `docs/development/work/K2.2/implementation-b-03.md` (added)
and `docs/development/007-work-packets.md` (one hunk at line 746, updating the `K2.2b` row).

## 2. The `PREV_C..NEW_C` diff

```text
$ git rev-list --count d05f1b00aa9be360f5b4e199f0e8f02b95774dbd..c430333028732c2a11ff0f1ee076de0a8686e21a
7

$ git log --oneline d05f1b00aa9be360f5b4e199f0e8f02b95774dbd..c430333028732c2a11ff0f1ee076de0a8686e21a
c4303330 K2.2b: pin control reentry against both late-attribution variants
59d21bd9 K2.2b B03-1: declare control host reads and pin five schedules and two ablations
7575e25f K2.2b: owner choice B-03 (option (a): test-and-manifest correction for K22B-R02-01; bounded delta review B-03; facts provenance corrected)
74224ded K2.2b: merge the review B-02 facts supplement (F 29490c22)
2530f9ed (origin/claude/k2.2b-review-02, claude/k2.2b-review-02) K2.2b: record independent review B-02 of 9fcafa4c (changes required)
29490c22 (origin/antigravity/k2.2b-review-02-facts, antigravity/k2.2b-review-02-facts) K2.2b: record collected facts for review B-02
9fcafa4c K2.2b: record round 2 at d05f1b00 for independent bounded review

$ git diff --stat=100 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd c430333028732c2a11ff0f1ee076de0a8686e21a
 docs/development/007-work-packets.md                |   2 +-
 docs/development/work/K2.2/implementation-b-02.md   | 191 +++++++++++
 docs/development/work/K2.2/owner-choice-b-03.md     |  61 ++++
 docs/development/work/K2.2/review-b-02.md           | 298 ++++++++++++++++
 docs/development/work/K2.2/review-b-02/brief-03.md  |  71 ++++
 docs/development/work/K2.2/review-b-02/controls.mjs | 172 ++++++++++
 docs/development/work/K2.2/review-b-02/facts.md     | 739 ++++++++++++++++++++++++++++++++++++++++
 docs/development/work/K2.2/verification-b.json      |  20 +-
 packages/kernel/tests/admission-ablation.test.ts    |  74 ++--
 packages/kernel/tests/admission-cases.json          |  61 +++-
 packages/kernel/tests/admission-runs.ts             |  68 +++-
 packages/kernel/tests/control-commits.test.ts       |   4 +-
 packages/kernel/tests/zone-analysis.ts              |   4 +
 13 files changed, 1730 insertions(+), 35 deletions(-)

$ git diff --name-status d05f1b00aa9be360f5b4e199f0e8f02b95774dbd c430333028732c2a11ff0f1ee076de0a8686e21a
M	docs/development/007-work-packets.md
A	docs/development/work/K2.2/implementation-b-02.md
A	docs/development/work/K2.2/owner-choice-b-03.md
A	docs/development/work/K2.2/review-b-02.md
A	docs/development/work/K2.2/review-b-02/brief-03.md
A	docs/development/work/K2.2/review-b-02/controls.mjs
A	docs/development/work/K2.2/review-b-02/facts.md
M	docs/development/work/K2.2/verification-b.json
M	packages/kernel/tests/admission-ablation.test.ts
M	packages/kernel/tests/admission-cases.json
M	packages/kernel/tests/admission-runs.ts
M	packages/kernel/tests/control-commits.test.ts
M	packages/kernel/tests/zone-analysis.ts

$ git diff --stat=100 7575e25f17e32c06e03d022218805be698ff7661 c430333028732c2a11ff0f1ee076de0a8686e21a
 docs/development/work/K2.2/verification-b.json   | 20 ++++++++++--
 packages/kernel/tests/admission-ablation.test.ts | 74 ++++++++++++++++++++++++++++++--------------
 packages/kernel/tests/admission-cases.json       | 61 +++++++++++++++++++++++++++++++++---
 packages/kernel/tests/admission-runs.ts          | 68 ++++++++++++++++++++++++++++++++++++++--
 packages/kernel/tests/control-commits.test.ts    |  4 +--
 packages/kernel/tests/zone-analysis.ts           |  4 +++
 6 files changed, 197 insertions(+), 34 deletions(-)

$ git diff --check d05f1b00aa9be360f5b4e199f0e8f02b95774dbd c430333028732c2a11ff0f1ee076de0a8686e21a ; echo "diff_check=$?"
diff_check=0
```

Per-commit file lists (`for c in 9fcafa4c 29490c22 2530f9ed 74224ded 7575e25f 59d21bd9 c4303330; do git diff-tree --no-commit-id --name-status -r -m "$c"; done`):

| Commit | Files |
|---|---|
| `9fcafa4c` | `M docs/development/007-work-packets.md`, `A docs/development/work/K2.2/implementation-b-02.md` |
| `29490c22` | `A docs/development/work/K2.2/review-b-02/facts.md` |
| `2530f9ed` | `A docs/development/work/K2.2/review-b-02.md`, `A docs/development/work/K2.2/review-b-02/{brief-03.md, controls.mjs}` |
| `74224ded` | Merge commit combining `2530f9ed` and `29490c22` |
| `7575e25f` | `A docs/development/work/K2.2/owner-choice-b-03.md` |
| `59d21bd9` | `M packages/kernel/tests/admission-cases.json` |
| `c4303330` | `M docs/development/work/K2.2/verification-b.json`, `M packages/kernel/tests/{admission-ablation.test.ts, admission-runs.ts, control-commits.test.ts, zone-analysis.ts}` |

### Production source and protected paths

```text
$ git diff --quiet d05f1b00aa9be360f5b4e199f0e8f02b95774dbd c430333028732c2a11ff0f1ee076de0a8686e21a -- packages/kernel/src packages/operation-contract/src; echo $?
0

$ git rev-parse d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/src c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/src
56492d16aff9ca40380c54d11d932fda7224887a
56492d16aff9ca40380c54d11d932fda7224887a

$ for p in tests/conformance/k0 tests/conformance/k0-candidate packages/kernel/package.json package-lock.json; do git diff --quiet d05f1b00aa9be360f5b4e199f0e8f02b95774dbd c430333028732c2a11ff0f1ee076de0a8686e21a -- "$p"; echo "$p exit=$?"; done
tests/conformance/k0 exit=0
tests/conformance/k0-candidate exit=0
packages/kernel/package.json exit=0
package-lock.json exit=0
```

Exit code is `0` for `packages/kernel/src` and `packages/operation-contract/src` (identical tree
`56492d16aff9ca40380c54d11d932fda7224887a`), and `0` for all four protected paths.

### 64-hex identity strings removed from tests

```text
$ python3 -c '
import re, subprocess
C1 = "d05f1b00aa9be360f5b4e199f0e8f02b95774dbd"
C2 = "c430333028732c2a11ff0f1ee076de0a8686e21a"
diff = subprocess.check_output(["git", "diff", "-U0", C1, C2, "--", "packages", "tests", "examples"], text=True)
removed = []
cur = None
for line in diff.splitlines():
    if line.startswith("--- "):
        cur = line[4:]
    elif line.startswith("-") and not line.startswith("---"):
        for m in re.findall(r"[0-9a-fA-F]{64}", line):
            removed.append((cur, m))
print("removed_64hex_count_in_tests_packages_examples:", len(removed))
for item in removed:
    print(item)
'
removed_64hex_count_in_tests_packages_examples: 0
```

Zero 64-hex strings were removed from tests (or anywhere under `packages`, `tests`, `examples`, or
across the full `PREV_C..NEW_C` diff).

### `verification-b.json` diff (`PREV_C..NEW_C`)

```text
$ git diff d05f1b00aa9be360f5b4e199f0e8f02b95774dbd c430333028732c2a11ff0f1ee076de0a8686e21a -- docs/development/work/K2.2/verification-b.json
@@ -4,7 +4,7 @@
   "administrative_files": [
     "docs/development/007-work-packets.md",
-    "docs/development/work/K2.2/implementation-b-02.md"
+    "docs/development/work/K2.2/implementation-b-03.md"
   ],
@@ -250,6 +250,22 @@
     {
       "revision": "0cfc3606c901b2a85aaa30c36f1e89bab614c922",
       "path": "docs/development/work/K2.2/owner-choice-b-02.md"
+    },
+    {
+      "revision": "7575e25f17e32c06e03d022218805be698ff7661",
+      "path": "docs/development/work/K2.2/implementation-b-02.md"
+    },
+    {
+      "revision": "7575e25f17e32c06e03d022218805be698ff7661",
+      "path": "docs/development/work/K2.2/review-b-02.md"
+    },
+    {
+      "revision": "7575e25f17e32c06e03d022218805be698ff7661",
+      "path": "docs/development/work/K2.2/review-b-02"
+    },
+    {
+      "revision": "7575e25f17e32c06e03d022218805be698ff7661",
+      "path": "docs/development/work/K2.2/owner-choice-b-03.md"
     }
   ],
@@ -507,7 +523,7 @@
       "minimum_counts": {
-        "tests": 5836
+        "tests": 5843
       },
```

## 3. CI: Packet verify run `49040030040`

`gh run view` ran once (no polling), outside the sandbox so `gh` could read `~/.config/gh/config.yml`
and reach GitHub.

```text
$ gh run view 49040030040 --repo ArrokothI/arrokothi
✓ claude/k2.2b Packet verify · 49040030040
Triggered via workflow_dispatch about 2 hours ago

JOBS
✓ verify in 1h56m27s (ID 150843965231)

ANNOTATIONS
! Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/checkout@v4, actions/setup-node@v4, actions/setup-python@v5, actions/upload-artifact@v4. For more information see: https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/
verify: .github#2

ARTIFACTS
packet-verify-c430333028732c2a11ff0f1ee076de0a8686e21a
```

Artifact metadata, download, SHA-256 and extraction:

```text
$ gh api repos/ArrokothI/arrokothi/actions/runs/49040030040/artifacts --jq '.artifacts[] | {id,name,size_in_bytes,digest,expired,created_at,workflow_run}'
{
  "created_at": "2026-12-13T01:21:52Z",
  "digest": "sha256:6b423c20301566a07d78d5698eec41ae7fa3be50eef463500c9890cb6bd8504f",
  "expired": false,
  "id": 16648578712,
  "name": "packet-verify-c430333028732c2a11ff0f1ee076de0a8686e21a",
  "size_in_bytes": 3212571,
  "workflow_run": {
    "head_branch": "claude/k2.2b",
    "head_repository_id": 1340987912,
    "head_sha": "545575331a61b97aca08a4c3aa6231aa12904550",
    "id": 49040030040,
    "repository_id": 1340987912
  }
}

$ gh api repos/ArrokothI/arrokothi/actions/artifacts/16648578712/zip > <scratch>/packet-verify-c4303330.zip

$ shasum -a 256 packet-verify-c4303330.zip
6b423c20301566a07d78d5698eec41ae7fa3be50eef463500c9890cb6bd8504f  packet-verify-c4303330.zip

$ unzip -o -q packet-verify-c4303330.zip -d artifact && find artifact -maxdepth 2 | sort
artifact
artifact/run.txt
artifact/summary.json
artifact/verify.json
artifact/verify.stderr.log

$ shasum -a 256 artifact/verify.json artifact/summary.json artifact/run.txt artifact/verify.stderr.log
1c082be78e9835267e05bbfff6c942e7395ec11b0770ece039abce9530db0403  artifact/verify.json
241f119a6463b017ebc4a297fa4c1c7752fcd0e360e422561c61af389d6c5750  artifact/summary.json
5daf9c76b4c2bf1bd4c43ec6f3396038cfbdb57f0ad810f147a6aad43b4b433c  artifact/run.txt
396ed235c3337ea6962858b586d8903936b85830c8bc6a717ad42494bc0a3341  artifact/verify.stderr.log

$ cat artifact/run.txt
revision=c430333028732c2a11ff0f1ee076de0a8686e21a
spec=docs/development/work/K2.2/verification-b.json
head=c430333028732c2a11ff0f1ee076de0a8686e21a
node=v26.10.0 npm=11.19.1 python=Python 3.13.18
runner=Linux x86_64 cpus=4
started=2026-12-12T23:25:53Z
finished=2026-12-13T01:21:50Z
exit=0
```

The downloaded artifact zip SHA-256 (`6b423c20301566a07d78d5698eec41ae7fa3be50eef463500c9890cb6bd8504f`)
matches the GitHub API `digest`. `workflow_run.head_sha` is resolved `NEW_H` (`54557533...`), and
the verified `revision` is `NEW_C` (`c4303330...`).

Extraction from `artifact/verify.json`:

```text
$ python3 -c '
import json
d = json.load(open("<scratch>/artifact/verify.json"))
print("operation:", d.get("operation"))
print("revision:", d.get("revision"))
print("specification:", d.get("specification"))
print("result:", d.get("result"))
print("result_reuse:", d.get("result_reuse"))
print("acceptance:", d.get("acceptance"))
print("checks_total:", len(d["checks"]), "checks_passed:", sum(1 for c in d["checks"] if c.get("passed") is True))
for c in d["checks"]:
    r = c.get("result")
    nested = r.get("result") if isinstance(r, dict) else r
    counts = c.get("counts") or (r.get("counts") if isinstance(r, dict) else None)
    print(c["id"], "passed=" + str(c.get("passed")), "exit=" + str(c.get("exit")), "status=" + str(c.get("status")), "nested_result=" + str(nested), "counts=" + (json.dumps(counts) if counts else "None"), sep="\t")
'
operation: verify
revision: c430333028732c2a11ff0f1ee076de0a8686e21a
specification: docs/development/work/K2.2/verification-b.json
result: checks_passed
result_reuse: False
acceptance: not evaluated
checks_total: 22 checks_passed: 22
tool-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 777}
inventory	passed=True	exit=None	status=None	nested_result=provenance_verified	counts={"artifact": 208, "mention": 1333, "additional": 8}
adoption	passed=True	exit=None	status=None	nested_result=mappings_complete	counts={"origins": 1549, "counterexamples": 621, "families": 26, "members": 415, "suite_targets": 74, "preserved": 23, "kills": 0}
dimensions	passed=True	exit=None	status=None	nested_result=coverage_reported	counts=None
registered-mutants	passed=True	exit=None	status=None	nested_result=selected_cases_passed	counts={"killed": 356}
refusal-mutants	passed=True	exit=None	status=None	nested_result=selected_cases_passed	counts={"killed": 358}
value-cost-mutants	passed=True	exit=None	status=None	nested_result=selected_cases_passed	counts={"killed": 238}
refusal-census	passed=True	exit=0	status=finished	nested_result=None	counts=None
oracle-census	passed=True	exit=0	status=finished	nested_result=None	counts=None
typecheck	passed=True	exit=0	status=finished	nested_result=None	counts=None
repository-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 5843, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k21-effect-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 83, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k22a-contract-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 363, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k22b-admission-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 869, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
archive-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 4, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
kernel-sweeps	passed=True	exit=0	status=finished	nested_result=None	counts=None
race-search	passed=True	exit=0	status=finished	nested_result=None	counts=None
value-cost-dimensions	passed=True	exit=0	status=finished	nested_result=None	counts=None
value-cost-continuations	passed=True	exit=0	status=finished	nested_result=None	counts=None
example-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 18, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
builder-docs	passed=True	exit=0	status=finished	nested_result=None	counts=None
area-gate	passed=True	exit=None	status=None	nested_result=reported	counts=None
```

`verify.json` also records `environment.node = "v26.10.0"`,
`environment.platform = "Linux-7.0.0-1018-aws-x86_64-with-glibc2.43"`, `area-gate` `advisory: true`
(`base: b251dfeac82863c7dba640b1aa0d8fa955755630`, `changed_paths: 84`, `behaviour_paths: 56`,
`open_origins: 0`), and `profiles_not_run`: `["live-provider", "large-memory-timing"]`.

## 4. Probes at `NEW_C`

### Procedure

```text
$ git checkout --detach c430333028732c2a11ff0f1ee076de0a8686e21a
HEAD is now at c4303330 K2.2b: pin control reentry against both late-attribution variants

$ git rev-parse HEAD
c430333028732c2a11ff0f1ee076de0a8686e21a

$ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --version
v26.10.0

$ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --no-warnings docs/development/work/K2.2/review-b-02/controls.mjs
(output quoted below; duration 3m39s; exit 0)

$ git switch claude/k2.2b
Previous HEAD position was c4303330 K2.2b: pin control reentry against both late-attribution variants
Switched to branch 'claude/k2.2b'
Your branch is up to date with 'origin/claude/k2.2b'.
```

`controls.mjs` spawns all child processes via `process.execPath`, so every child used Node `v26.10.0`.
The working tree was clean before detaching and after switching back to `claude/k2.2b`.

### Probe output (`controls.mjs` at `c430333028732c2a11ff0f1ee076de0a8686e21a`, exit 0)

Note: the unmodified run prints the script's hardcoded banner `== C2 unmodified` (at `NEW_C`), and a
trailing space after `mismatched: 0` is omitted below to keep `git diff --check` clean.

```text
== C2 unmodified
withdraw outer: {
  'namespace/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'execution_ended; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'repeat:approve@4 same-object; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'execution_ended; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 0
== h-consent
withdraw outer: {
  'namespace/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'execution_ended; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 4 CS-NS-approve-withdraw, CS-NS-approve-deny, CS-NS-approve-attempt, CS-NS-approve-cancel
h-consent: suites tests=785 pass=780 fail=5 failing: CS-NS-approve-withdraw | CS-NS-approve-deny | CS-NS-approve-attempt | CS-NS-approve-cancel | the executed set is exactly the manifest's CS- WD- rows, each once, as committed
== h-withdraw
withdraw outer: {
  'namespace/withdraw': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'repeat:approve@4 same-object; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'execution_ended; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 6 CS-NS-withdraw-approve, WD-LATE-cancel, WD-LATE-fail, CS-NS-withdraw-withdraw, CS-NS-withdraw-attempt, CS-NS-withdraw-cancel
h-withdraw: suites tests=785 pass=778 fail=7 failing: CS-NS-withdraw-approve | CS-NS-withdraw-withdraw | CS-NS-withdraw-attempt | CS-NS-withdraw-cancel | WD-LATE-cancel | WD-LATE-fail | the executed set is exactly the manifest's CS- WD- rows, each once, as committed
== terminal-first
withdraw outer: {
  'namespace/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'execution_ended; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'repeat:approve@4 same-object; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'execution_ended; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 2 WD-LATE-cancel, WD-LATE-fail
terminal-first: suites tests=785 pass=782 fail=3 failing: WD-LATE-cancel | WD-LATE-fail | the executed set is exactly the manifest's CS- WD- rows, each once, as committed
== late-consent
withdraw outer: {
  'namespace/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'execution_ended; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 4 CS-NS-approve-withdraw, CS-NS-approve-deny, CS-NS-approve-attempt, CS-NS-approve-cancel
late-consent: suites tests=785 pass=780 fail=5 failing: CS-NS-approve-withdraw | CS-NS-approve-deny | CS-NS-approve-attempt | CS-NS-approve-cancel | the executed set is exactly the manifest's CS- WD- rows, each once, as committed
== late-withdraw
withdraw outer: {
  'namespace/withdraw': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'threw plan refused: its Execution changed after the plan was forme; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'repeat:approve@4 same-object; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'execution_ended; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 3 CS-NS-withdraw-withdraw, CS-NS-withdraw-attempt, CS-NS-withdraw-cancel
late-withdraw: suites tests=785 pass=781 fail=4 failing: CS-NS-withdraw-withdraw | CS-NS-withdraw-attempt | CS-NS-withdraw-cancel | the executed set is exactly the manifest's CS- WD- rows, each once, as committed
== h-presence
withdraw outer: {
  'namespace/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'execution_ended; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'repeat:approve@4 same-object; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'execution_ended; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 2 CI-PRESENCE-account, CI-PRESENCE-resourceVersion
h-presence: suites tests=785 pass=782 fail=3 failing: CI-PRESENCE-account | CI-PRESENCE-resourceVersion | the executed set is exactly the manifest's AD- CI- rows, each once, as committed
== h-retired
withdraw outer: {
  'namespace/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'execution_ended; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'repeat:approve@4 same-object; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'execution_ended; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 1 AD-RETIRED
h-retired: suites tests=785 pass=783 fail=2 failing: AD-RETIRED | the executed set is exactly the manifest's AD- CI- rows, each once, as committed
== own-retired
withdraw outer: {
  'namespace/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'namespace/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'namespace/cancel': 'execution_ended; {"inner":1,"wd":[],"rows":0,"inv":0}',
  'namespace/revoke': 'wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}',
  'cancelScopes/attempt': 'may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}',
  'cancelScopes/withdraw': 'repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}'
}
consent outer: {
  'namespace/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'namespace/approve': 'repeat:approve@4 same-object; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}',
  'namespace/cancel': 'execution_ended; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}',
  'namespace/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}',
  'approveScopes/attempt': 'already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}',
  'approveScopes/withdraw': 'withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}'
}
manifest rows: 224, mismatched: 1 AD-RETIRED
own-retired: suites tests=785 pass=783 fail=2 failing: AD-RETIRED | the executed set is exactly the manifest's AD- CI- rows, each once, as committed
```

### Failing maintained rows and tests by variant

| Variant | Mismatched ordinary rows (of 224) | Failing suite tests (of 785 across 13 `SUITES`) |
|---|---|---|
| Unmodified (`schedules`) | `0` | Not run by `controls.mjs` (CI `repository-tests` 5843/5843 and `k22b-admission-tests` 869/869 passed) |
| `h-consent` | `4`: `CS-NS-approve-withdraw`, `CS-NS-approve-deny`, `CS-NS-approve-attempt`, `CS-NS-approve-cancel` | `5` (`780` pass): the 4 rows above + `the executed set is exactly the manifest's CS- WD- rows, each once, as committed` (`admission-consent.test.ts`) |
| `h-withdraw` | `6`: `CS-NS-withdraw-approve`, `WD-LATE-cancel`, `WD-LATE-fail`, `CS-NS-withdraw-withdraw`, `CS-NS-withdraw-attempt`, `CS-NS-withdraw-cancel` | `7` (`778` pass): the 6 rows above + `the executed set is exactly the manifest's CS- WD- rows, each once, as committed` (`admission-consent.test.ts`) |
| `terminal-first` | `2`: `WD-LATE-cancel`, `WD-LATE-fail` | `3` (`782` pass): the 2 rows above + `the executed set is exactly the manifest's CS- WD- rows, each once, as committed` (`admission-consent.test.ts`) |
| `late-consent` | `4`: `CS-NS-approve-withdraw`, `CS-NS-approve-deny`, `CS-NS-approve-attempt`, `CS-NS-approve-cancel` | `5` (`780` pass): the 4 rows above + `the executed set is exactly the manifest's CS- WD- rows, each once, as committed` (`admission-consent.test.ts`); also pinned by `ABL-B16` in `admission-ablation.test.ts` (expecting `CS-NS-approve-attempt`, `CS-NS-approve-cancel`) |
| `late-withdraw` | `3`: `CS-NS-withdraw-withdraw`, `CS-NS-withdraw-attempt`, `CS-NS-withdraw-cancel` | `4` (`781` pass): the 3 rows above + `the executed set is exactly the manifest's CS- WD- rows, each once, as committed` (`admission-consent.test.ts`); also pinned by `ABL-B15` in `admission-ablation.test.ts` (expecting all 3 rows) |
| `h-presence` | `2`: `CI-PRESENCE-account`, `CI-PRESENCE-resourceVersion` | `3` (`782` pass): the 2 rows above + `the executed set is exactly the manifest's AD- CI- rows, each once, as committed` (`admission-record.test.ts`) |
| `h-retired` | `1`: `AD-RETIRED` | `2` (`783` pass): `AD-RETIRED` + `the executed set is exactly the manifest's AD- CI- rows, each once, as committed` (`admission-record.test.ts`) |
| `own-retired` | `1`: `AD-RETIRED` | `2` (`783` pass): `AD-RETIRED` + `the executed set is exactly the manifest's AD- CI- rows, each once, as committed` (`admission-record.test.ts`) |

### Schedules in `controls.mjs` vs maintained rows and tests

| Schedule | Unmodified output at `NEW_C` | Variants changing schedule output | Maintained row / test that fails under those variants |
|---|---|---|---|
| `withdraw` / `namespace/withdraw` | `repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}` | `h-withdraw`, `late-withdraw` (both throw stale-plan refusal) | `CS-NS-withdraw-withdraw` (`admission-consent.test.ts`, fails under `h-withdraw` and `late-withdraw`; also target of `ABL-B15`) |
| `withdraw` / `namespace/attempt` | `may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}` | `h-withdraw`, `late-withdraw` (both throw stale-plan refusal) | `CS-NS-withdraw-attempt` (`admission-consent.test.ts`, fails under `h-withdraw` and `late-withdraw`; also target of `ABL-B15`) |
| `withdraw` / `namespace/cancel` | `execution_ended; {"inner":1,"wd":[],"rows":0,"inv":0}` | `h-withdraw`, `late-withdraw` (both throw stale-plan refusal) | `CS-NS-withdraw-cancel` (`admission-consent.test.ts`, fails under `h-withdraw` and `late-withdraw`; also target of `ABL-B15`) |
| `withdraw` / `namespace/revoke` | `wd@4; {"inner":1,"wd":[4],"rows":0,"inv":0}` | None of the 8 variants | None (manifest `exclusions` list `no ... policy change`) |
| `withdraw` / `cancelScopes/attempt` | `may_have_acted same-receipt; {"inner":1,"wd":[],"rows":1,"inv":1}` | None of the 8 variants | None (manifest `exclusions` state `No visibility or power getter coverage claimed here`) |
| `withdraw` / `cancelScopes/withdraw` | `repeat@4 same-object; {"inner":1,"wd":[4],"rows":0,"inv":0}` | None of the 8 variants | None (manifest `exclusions` state `No visibility or power getter coverage claimed here`) |
| `consent` / `namespace/attempt` | `already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}` | `h-consent`, `late-consent` (both throw stale-plan refusal) | `CS-NS-approve-attempt` (`admission-consent.test.ts`, fails under `h-consent` and `late-consent`; also target of `ABL-B16`) |
| `consent` / `namespace/approve` | `repeat:approve@4 same-object; {"inner":1,"cons":[4],"wd":[],"rows":0,"inv":0}` | `h-consent`, `late-consent` (both throw stale-plan refusal) | No exact `approve/approve` row in `admission-cases.json`; `CS-NS-approve-deny` (outer `approve`, inner `deny` on the same contract in F1, `admission-consent.test.ts`) fails under `h-consent` and `late-consent` |
| `consent` / `namespace/cancel` | `execution_ended; {"inner":1,"cons":[],"wd":[],"rows":0,"inv":0}` | `h-consent`, `late-consent` (both throw stale-plan refusal) | `CS-NS-approve-cancel` (`admission-consent.test.ts`, fails under `h-consent` and `late-consent`; also target of `ABL-B16`) |
| `consent` / `namespace/withdraw` | `withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}` | `h-consent`, `late-consent` (both throw stale-plan refusal) | `CS-NS-approve-withdraw` (`admission-consent.test.ts`, F1, fails under `h-consent` and `late-consent`) |
| `consent` / `approveScopes/attempt` | `already_attempted; {"inner":1,"cons":[],"wd":[],"rows":1,"inv":1}` | None of the 8 variants | None (manifest `exclusions` state `No visibility or power getter coverage claimed here`) |
| `consent` / `approveScopes/withdraw` | `withdrawn; {"inner":1,"cons":[],"wd":[4],"rows":0,"inv":0}` | None of the 8 variants | None (manifest `exclusions` state `No visibility or power getter coverage claimed here`) |

## 5. Tests and rows `implementation-b-03.md` names to close each criterion or finding

Source: `docs/development/work/K2.2/implementation-b-03.md` §Changes and coverage and §Validation
and interpretation (addressing finding `K22B-R02-01` and brief-03 criteria `B03-1` to `B03-5`).

### Verification commands at `NEW_C` (`c430333028732c2a11ff0f1ee076de0a8686e21a`)

```text
$ git diff --quiet c430333028732c2a11ff0f1ee076de0a8686e21a 545575331a61b97aca08a4c3aa6231aa12904550 -- packages tests && echo "NEW_C..NEW_H packages+tests identical: exit=0"
NEW_C..NEW_H packages+tests identical: exit=0

$ python3 -c '
import json, subprocess, fnmatch

C2 = "d05f1b00aa9be360f5b4e199f0e8f02b95774dbd"
M1 = "59d21bd9f5ed140112ae7354448d2d1d98819f38"
C3 = "c430333028732c2a11ff0f1ee076de0a8686e21a"

def show(rev, path):
    return subprocess.check_output(["git", "show", f"{rev}:{path}"], text=True)

m2 = json.loads(show(C2, "packages/kernel/tests/admission-cases.json"))
m3 = json.loads(show(C3, "packages/kernel/tests/admission-cases.json"))

print("manifest M1==C3 byte-equal:", show(M1, "packages/kernel/tests/admission-cases.json") == show(C3, "packages/kernel/tests/admission-cases.json"))
print("C2 rows:", len(m2["rows"]), "C3 rows:", len(m3["rows"]))
ord3 = [k for k in m3["rows"] if not k.startswith("ABL-")]
abl3 = [k for k in m3["rows"] if k.startswith("ABL-")]
print("C3 ordinary:", len(ord3), "ablation:", len(abl3))
preserved_exact = all(k in m3["rows"] and m3["rows"][k] == m2["rows"][k] for k in m2["rows"])
added = [k for k in m3["rows"] if k not in m2["rows"]]
removed = [k for k in m2["rows"] if k not in m3["rows"]]
print("all C2 rows identical at C3:", preserved_exact)
print("added rows:", added)
print("removed rows:", removed)
point_key = [k for k in m3 if isinstance(m3[k], dict) and "H" in m3[k]]
print("key declaring H:", point_key, "keys:", list(m3[point_key[0]].keys()) if point_key else None)
print("old exclusion string present in C3:", any("B, K, C, I and A are its only points" in x for x in m3["exclusions"]))

for f in ["packages/kernel/tests/zone-analysis.ts", "packages/kernel/tests/control-commits.test.ts"]:
    s2 = show(C2, f)
    s3 = show(C3, f)
    after2 = s2[s2.index("*/") + 2:]
    after3 = s3[s3.index("*/") + 2:]
    print(f, "after_initial_comment_equal:", after2 == after3)

spec = json.loads(show(C3, "docs/development/work/K2.2/verification-b.json"))
targets = [
    "packages/kernel/tests/admission-consent.test.ts",
    "packages/kernel/tests/admission-ablation.test.ts",
    "packages/kernel/tests/control-commits.test.ts",
    "packages/kernel/tests/admission-matrix.test.ts",
    "packages/kernel/tests/admission-record.test.ts",
]
for t in targets:
    runners = []
    for c in spec["checks"]:
        if t in c.get("argv", []):
            runners.append(c["id"] + " (argv)")
        for g in c.get("catalog", {}).get("globs", []):
            if fnmatch.fnmatch(t, g):
                runners.append(c["id"] + " (glob " + g + ")")
    print(f"SPEC runs {t} -> {runners}")
'
manifest M1==C3 byte-equal: True
C2 rows: 233 C3 rows: 240
C3 ordinary: 224 ablation: 16
all C2 rows identical at C3: True
added rows: ['CS-NS-withdraw-withdraw', 'CS-NS-withdraw-attempt', 'CS-NS-withdraw-cancel', 'CS-NS-approve-attempt', 'CS-NS-approve-cancel', 'ABL-B15', 'ABL-B16']
removed rows: []
key declaring H: ['points'] keys: ['B', 'K', 'C', 'I', 'A', 'H']
old exclusion string present in C3: False
packages/kernel/tests/zone-analysis.ts after_initial_comment_equal: True
packages/kernel/tests/control-commits.test.ts after_initial_comment_equal: True
SPEC runs packages/kernel/tests/admission-consent.test.ts -> ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'k22b-admission-tests (argv)']
SPEC runs packages/kernel/tests/admission-ablation.test.ts -> ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'k22b-admission-tests (argv)']
SPEC runs packages/kernel/tests/control-commits.test.ts -> ['repository-tests (glob packages/kernel/tests/*.test.ts)']
SPEC runs packages/kernel/tests/admission-matrix.test.ts -> ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'k22b-admission-tests (argv)']
SPEC runs packages/kernel/tests/admission-record.test.ts -> ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'k22b-admission-tests (argv)']

$ git grep -n "familyCases(" c430333028732c2a11ff0f1ee076de0a8686e21a -- packages/kernel/tests
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-ablation.test.ts:231:for (const { name, run } of familyCases(RUNS, ["ABL-"])) test(name, run);
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-consent.test.ts:14:for (const { name, run } of familyCases(ADMISSION_RUNS, ["CS-", "WD-"])) test(name, run);
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-family.ts:23:export function familyCases(runs: Readonly<Record<string, () => string>>, prefixes: readonly string[]): readonly FamilyCase[] {
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-matrix.test.ts:14:for (const { name, run } of familyCases(ADMISSION_RUNS, ["RV-", "DE-"])) test(name, run);
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-policy.test.ts:14:for (const { name, run } of familyCases(ADMISSION_RUNS, ["PG-"])) test(name, run);
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-record.test.ts:14:for (const { name, run } of familyCases(ADMISSION_RUNS, ["AD-", "CI-"])) test(name, run);

$ git grep -n -E 'CS-NS-|ABL-B1[56]' c430333028732c2a11ff0f1ee076de0a8686e21a -- packages/kernel/tests/admission-runs.ts packages/kernel/tests/admission-ablation.test.ts packages/kernel/tests/control-commits.test.ts packages/kernel/tests/zone-analysis.ts
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-ablation.test.ts:159:    id: "ABL-B15", // late-withdraw
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-ablation.test.ts:161:    rows: ["CS-NS-withdraw-withdraw", "CS-NS-withdraw-attempt", "CS-NS-withdraw-cancel"],
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-ablation.test.ts:165:    id: "ABL-B16", // late-consent
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-ablation.test.ts:167:    rows: ["CS-NS-approve-attempt", "CS-NS-approve-cancel"],
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-runs.ts:1312:  RUNS[`CS-NS-${outer}-${inner}`] = () => {
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-runs.ts:1390:RUNS["CS-NS-withdraw-withdraw"] = () => namespaceOrder("withdraw", "withdraw");
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/admission-runs.ts:1393:    RUNS[`CS-NS-${outer}-${inner}`] = () => namespaceOrder(outer, inner);
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/control-commits.test.ts:20: *   This misses required host reads like `namespace` (CS-NS-*). Every refusal ends the request.
c430333028732c2a11ff0f1ee076de0a8686e21a:packages/kernel/tests/zone-analysis.ts:29: * finishes. CS-NS-withdraw-* and CS-NS-approve-* exercise these reads at runtime (ABL-B15/B16).

$ /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --no-warnings --input-type=module -e '
import { MANIFEST, ADMISSION_RUNS } from "./packages/kernel/tests/admission-runs.ts";
const ids = [
  "CS-NS-withdraw-withdraw",
  "CS-NS-withdraw-attempt",
  "CS-NS-withdraw-cancel",
  "CS-NS-approve-attempt",
  "CS-NS-approve-cancel",
  "CS-NS-approve-withdraw",
  "CS-NS-withdraw-approve",
  "CS-NS-approve-deny",
];
for (const id of ids) console.log(id, "manifest:", Object.hasOwn(MANIFEST.rows, id), "runner:", Object.hasOwn(ADMISSION_RUNS, id));
for (const id of ["ABL-B15", "ABL-B16"]) console.log(id, "manifest:", Object.hasOwn(MANIFEST.rows, id), "observation:", MANIFEST.rows[id]?.observation);
'
CS-NS-withdraw-withdraw manifest: true runner: true
CS-NS-withdraw-attempt manifest: true runner: true
CS-NS-withdraw-cancel manifest: true runner: true
CS-NS-approve-attempt manifest: true runner: true
CS-NS-approve-cancel manifest: true runner: true
CS-NS-approve-withdraw manifest: true runner: true
CS-NS-withdraw-approve manifest: true runner: true
CS-NS-approve-deny manifest: true runner: true
ABL-B15 manifest: true observation: red=CS-NS-withdraw-withdraw,CS-NS-withdraw-attempt,CS-NS-withdraw-cancel
ABL-B16 manifest: true observation: red=CS-NS-approve-attempt,CS-NS-approve-cancel
```

### Criterion / finding mapping

| Criterion / Finding | Named rows, tests or files in `implementation-b-03.md` | Exists at `NEW_C` | File run by `SPEC` (`verification-b.json`) |
|---|---|---|---|
| `K22B-R02-01` / `B03-1` | `packages/kernel/tests/admission-cases.json` (committed alone in `59d21bd9`, unchanged in `c4303330`): declares `points.H`, drops `"B, K, C, I and A are its only points"`, adds H exclusions and 7 observations (233 C2 rows preserved verbatim; 240 total = 224 ordinary + 16 ablation) | Yes (manifest at `59d21bd9` byte-equal to `NEW_C`; all 233 C2 rows identical; 7 new rows added) | Loaded and checked by all five `packages/kernel/tests/admission-*.test.ts` files via `familyCases` (`repository-tests` glob `packages/kernel/tests/*.test.ts` and `k22b-admission-tests` argv) |
| `K22B-R02-01` / `B03-2` | `CS-NS-withdraw-withdraw`, `CS-NS-withdraw-attempt`, `CS-NS-withdraw-cancel` (`namespaceOrder` in `packages/kernel/tests/admission-runs.ts`) | Yes (all 3 in `MANIFEST.rows` and `ADMISSION_RUNS` at `NEW_C`) | `packages/kernel/tests/admission-consent.test.ts` (`familyCases(ADMISSION_RUNS, ["CS-", "WD-"])`): run by `repository-tests` (glob) and `k22b-admission-tests` (argv) |
| `K22B-R02-01` / `B03-3` | `CS-NS-approve-attempt`, `CS-NS-approve-cancel` (`namespaceOrder` in `packages/kernel/tests/admission-runs.ts`); validation table also notes existing `CS-NS-approve-withdraw` and `CS-NS-approve-deny` (and `CS-NS-withdraw-approve`) | Yes (all in `MANIFEST.rows` and `ADMISSION_RUNS` at `NEW_C`) | `packages/kernel/tests/admission-consent.test.ts` (`familyCases(ADMISSION_RUNS, ["CS-", "WD-"])`): run by `repository-tests` (glob) and `k22b-admission-tests` (argv) |
| `K22B-R02-01` / `B03-4` | `ABL-B15` (`late-withdraw` -> `CS-NS-withdraw-withdraw`, `CS-NS-withdraw-attempt`, `CS-NS-withdraw-cancel`), `ABL-B16` (`late-consent` -> `CS-NS-approve-attempt`, `CS-NS-approve-cancel`), plus family check (`familyCases(RUNS, ["ABL-"])`) and `"each ablation names a manifest row of another runner"` | Yes (`ABL-B15` at line 159 and `ABL-B16` at line 165 of `admission-ablation.test.ts`; both in `MANIFEST.rows` at `NEW_C`) | `packages/kernel/tests/admission-ablation.test.ts`: run by `repository-tests` (glob) and `k22b-admission-tests` (argv) |
| `K22B-R02-01` / `B03-5` | Header comment in `packages/kernel/tests/zone-analysis.ts` (lines 27-29) and planner summary comment in `packages/kernel/tests/control-commits.test.ts` (lines 19-20) | Yes (both comments present at `NEW_C`; both files byte-equal to `PREV_C` after their initial block comment) | `packages/kernel/tests/control-commits.test.ts` (which imports `./zone-analysis.ts` at line 69): run by `repository-tests` (glob `packages/kernel/tests/*.test.ts`; not in `k22b-admission-tests` argv). `zone-analysis.ts` is also imported by `admission-ablation.test.ts`, `ambient-reads.test.ts`, `effects-ablation.test.ts`, `state-types.test.ts`, and `packages/sdk/tests/value-capture-static.test.ts` |
