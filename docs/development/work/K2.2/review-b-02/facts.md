# K2.2b review B-02: collected facts

This file gathers facts for review B-02. It gives no verdict, no severities and no fixes. Each fact
comes with the exact command that produced it and that command's output (trimmed where long, keeping
the decisive lines).

| Name | Value |
|---|---|
| Owner choice B-02 | `0cfc3606c901b2a85aaa30c36f1e89bab614c922` |
| Reviewed C (review B-01) | `f807d5577f1ffdfdff7c614aaff4b6e002aaf089` |
| New C (`C2`) | `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd` |
| New H (`H2`) | `9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2` |
| Packet verify run | [49015516762](https://github.com/ArrokothI/arrokothi/actions/runs/49015516762) |

- **Sources read at `H2`:** [owner-choice-b-02.md](../owner-choice-b-02.md), the Findings and
  Independent probes sections of [review-b-01.md](../review-b-01.md), and
  [implementation-b-02.md](../implementation-b-02.md).
- **Environment:** the local checkout at `/Users/rex-shih/Documents/ArrokothI/arrokothi`, Darwin
  arm64, Node v26.10.0 from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, Python 3.14.6.
  No extra clone was made. Nothing under `~/.claude/projects` was read.
- **Collected by:** Antigravity, 2026-12-12.

## 1. Ancestry and the `C2..H2` file list

```text
$ git merge-base --is-ancestor 0cfc3606c901b2a85aaa30c36f1e89bab614c922 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd; echo "0cfc3606 -> C2 exit=$?"
0cfc3606 -> C2 exit=0

$ git merge-base --is-ancestor d05f1b00aa9be360f5b4e199f0e8f02b95774dbd 9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2; echo "C2 -> H2 exit=$?"
C2 -> H2 exit=0

$ git merge-base --is-ancestor f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd; echo "f807d557 -> C2 exit=$?"
f807d557 -> C2 exit=0

$ git rev-list --count d05f1b00aa9be360f5b4e199f0e8f02b95774dbd..9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2
1

$ git log --oneline d05f1b00aa9be360f5b4e199f0e8f02b95774dbd..9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2
9fcafa4c (HEAD -> claude/k2.2b, origin/claude/k2.2b) K2.2b: record round 2 at d05f1b00 for independent bounded review

$ git diff --name-status d05f1b00aa9be360f5b4e199f0e8f02b95774dbd 9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2
M	docs/development/007-work-packets.md
A	docs/development/work/K2.2/implementation-b-02.md

$ git diff --stat d05f1b00aa9be360f5b4e199f0e8f02b95774dbd 9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2
 docs/development/007-work-packets.md              |   2 +-
 docs/development/work/K2.2/implementation-b-02.md | 191 ++++++++++++++++++++++
 2 files changed, 192 insertions(+), 1 deletion(-)

$ git diff -U0 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd 9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2 -- docs/development/007-work-packets.md | cut -c1-140
diff --git a/docs/development/007-work-packets.md b/docs/development/007-work-packets.md
index 23b12d50..ebe06f66 100644
--- a/docs/development/007-work-packets.md
+++ b/docs/development/007-work-packets.md
@@ -746 +746 @@ there is no second editable “done” checkbox in 001.
-| K2.2b | WAITING_FOR_REVIEW | Split from K2.2 by the owner, 2026-12-03 ([brief 01](work/K2.2/brief-01.md) decision 1). Depends on K2.2a, i
+| K2.2b | WAITING_FOR_REVIEW | Split from K2.2 by the owner, 2026-12-03 ([brief 01](work/K2.2/brief-01.md) decision 1). Depends on K2.2a, i
```

Only two files change in `C2..H2`: `docs/development/work/K2.2/implementation-b-02.md` (added) and
`docs/development/007-work-packets.md` (one hunk, line 746, replacing the `K2.2b` row).

## 2. The `f807d557..C2` diff

```text
$ git rev-list --count f807d5577f1ffdfdff7c614aaff4b6e002aaf089..d05f1b00aa9be360f5b4e199f0e8f02b95774dbd
6

$ git log --oneline f807d5577f1ffdfdff7c614aaff4b6e002aaf089..d05f1b00aa9be360f5b4e199f0e8f02b95774dbd
d05f1b00 K2.2b: refresh 40 derived read digests after the sweep description correction
096bc06d K2.2b: order host controls, preserve presence and admission history, strengthen bounded evidence
d496ca60 K2.2b: pin review B-01 counterexamples and pair snapshots before runners
0cfc3606 K2.2b: owner choice B-02 (review B-01's eight findings accepted, design B-01 §1.5 amended, no design check, bounded delta review B-02; Astra 6.3 implements, Claude reviews)
d3142a0c (origin/codex/k2.2b-review-01, codex/k2.2b-review-01) K2.2b: record independent review B-01 of 149ed7ef (changes required)
149ed7ef K2.2b: implementation report B-01 at C f807d557 (CI deviation 1); 007 row WAITING_FOR_REVIEW

$ git diff --stat=100 f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd
 docs/development/002-implemented-kernel-baseline.md     |  98 ++++----
 docs/development/007-work-packets.md                    |   2 +-
 docs/development/017-known-limitations.md               |   2 +-
 docs/development/work/K2.2/implementation-b-01.md       |  80 +++++--
 docs/development/work/K2.2/owner-choice-b-02.md         |  78 +++++++
 docs/development/work/K2.2/review-b-01.md               | 441 ++++++++++++++++++++++++++++++++++++
 docs/development/work/K2.2/review-b-01/brief-02.md      |  78 +++++++
 docs/development/work/K2.2/review-b-01/controls.mjs     |  72 ++++++
 docs/development/work/K2.2/review-b-01/fixtures.py      |  80 +++++++
 docs/development/work/K2.2/review-b-01/identity.mjs     |  64 ++++++
 docs/development/work/K2.2/review-b-01/observations.mjs |  92 ++++++++
 docs/development/work/K2.2/review-b-01/reads.mjs        |  48 ++++
 docs/development/work/K2.2/verification-b.json          |  20 +-
 packages/kernel/src/admission.ts                        |   4 +-
 packages/kernel/src/coordinator.ts                      |  32 +--
 packages/kernel/src/effect-mode.ts                      |   2 +-
 packages/kernel/src/envelope.ts                         |  24 +-
 packages/kernel/src/identity.ts                         |  16 +-
 packages/kernel/src/inspection.ts                       |   2 +-
 packages/kernel/src/outcome.ts                          |  12 +-
 packages/kernel/src/plan.ts                             |  12 +-
 packages/kernel/src/state.ts                            |  10 +-
 packages/kernel/tests/admission-ablation.test.ts        |  17 +-
 packages/kernel/tests/admission-cases.json              | 148 +++++++++---
 packages/kernel/tests/admission-runs.ts                 | 227 ++++++++++++++++++-
 packages/kernel/tests/ambient-reads.test.ts             |   2 +-
 packages/kernel/tests/contract-admission.test.ts        |  17 +-
 packages/kernel/tests/effects-dispatch.test.ts          |  19 +-
 packages/kernel/tests/sweep/fault-scenarios.ts          |   2 +-
 packages/kernel/tests/zone-analysis.ts                  |   2 +-
 tests/fixtures/packet-tools/adoption.json               |  80 +++----
 31 files changed, 1582 insertions(+), 201 deletions(-)

$ git diff --check f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd; echo "diff --check exit=$?"
diff --check exit=0
```

From `git diff --name-status f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd`,
all 31 entries are `M` except these seven, which are `A`: `docs/development/work/K2.2/owner-choice-b-02.md`,
`docs/development/work/K2.2/review-b-01.md` and the five files under `docs/development/work/K2.2/review-b-01/`.

Per-commit file lists (`for c in 149ed7ef d3142a0c 0cfc3606 d496ca60 096bc06d d05f1b00; do git diff-tree --no-commit-id --name-only -r $c; done`):

| Commit | Files |
|---|---|
| `149ed7ef` | `docs/development/007-work-packets.md`, `docs/development/work/K2.2/implementation-b-01.md` |
| `d3142a0c` | `docs/development/work/K2.2/review-b-01.md`, `docs/development/work/K2.2/review-b-01/{brief-02.md, controls.mjs, fixtures.py, identity.mjs, observations.mjs, reads.mjs}` |
| `0cfc3606` | `docs/development/work/K2.2/owner-choice-b-02.md` |
| `d496ca60` | `packages/kernel/tests/admission-cases.json` |
| `096bc06d` | `docs/development/002-implemented-kernel-baseline.md`, `docs/development/017-known-limitations.md`, `docs/development/work/K2.2/verification-b.json`, nine `packages/kernel/src/*` files and eight `packages/kernel/tests/*` files |
| `d05f1b00` | `tests/fixtures/packet-tools/adoption.json` |

### Protected paths

```text
$ for p in tests/conformance/k0 tests/conformance/k0-candidate packages/kernel/package.json package-lock.json; do git diff --quiet f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd -- $p; echo "$p diff-quiet exit=$?"; done
tests/conformance/k0 diff-quiet exit=0
tests/conformance/k0-candidate diff-quiet exit=0
packages/kernel/package.json diff-quiet exit=0
package-lock.json diff-quiet exit=0
```

None of the four paths changed between `f807d557` and `C2`.

### 64-hex strings removed from tests

```text
$ git diff -U0 f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd -- 'packages/*/tests' 'packages/*/*/tests' tests examples | grep -E '^-[^-]' | grep -oE '[0-9a-fA-F]{64}' | sort | uniq -c
   2 0776db0412d6873011307025404d6852ea1995ffad6e749eee527a77fa0ff86f
  38 6c457ed0e08586e97fd2700cc097d9bdf5cf821dfa2d566ff98739c22319577c

$ git diff -U0 f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd | grep -E '^(\+\+\+|---)|^-[^-]' | awk '/^--- /{f=$2} /^-[^-]/{if($0 ~ /[0-9a-fA-F]{64}/) print f}' | sort | uniq -c
  40 a/tests/fixtures/packet-tools/adoption.json
```

Per changed test file (`for f in $(git diff --name-only f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd -- packages/kernel/tests tests); do ... done`):

```text
packages/kernel/tests/admission-ablation.test.ts removed_lines_with_64hex=0 added_lines_with_64hex=0
packages/kernel/tests/admission-cases.json removed_lines_with_64hex=0 added_lines_with_64hex=0
packages/kernel/tests/admission-runs.ts removed_lines_with_64hex=0 added_lines_with_64hex=0
packages/kernel/tests/ambient-reads.test.ts removed_lines_with_64hex=0 added_lines_with_64hex=0
packages/kernel/tests/contract-admission.test.ts removed_lines_with_64hex=0 added_lines_with_64hex=0
packages/kernel/tests/effects-dispatch.test.ts removed_lines_with_64hex=0 added_lines_with_64hex=0
packages/kernel/tests/sweep/fault-scenarios.ts removed_lines_with_64hex=0 added_lines_with_64hex=0
packages/kernel/tests/zone-analysis.ts removed_lines_with_64hex=0 added_lines_with_64hex=0
tests/fixtures/packet-tools/adoption.json removed_lines_with_64hex=40 added_lines_with_64hex=40
```

By-member comparison of `tests/fixtures/packet-tools/adoption.json`:

```text
$ git show f807d5577f1ffdfdff7c614aaff4b6e002aaf089:tests/fixtures/packet-tools/adoption.json > /tmp/adopt_F.json; git show d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:tests/fixtures/packet-tools/adoption.json > /tmp/adopt_C.json; python3 - <<'EOF'
import json,collections
def rows(p):
    out={}
    for line in open(p):
        s=line.strip().rstrip(',')
        if s.startswith('{"member"'):
            d=json.loads(s); out[d['member']]=d
    return out
a=rows('/tmp/adopt_F.json'); b=rows('/tmp/adopt_C.json')
print('members F',len(a),'C',len(b),'same set',set(a)==set(b))
ch=collections.Counter(); files=collections.Counter(); trans=collections.Counter()
for m in a:
    if a[m]!=b[m]:
        keys=tuple(sorted(k for k in set(a[m])|set(b[m]) if a[m].get(k)!=b[m].get(k)))
        ch[keys]+=1; files[a[m]['file']]+=1; trans[(a[m].get('reads'),b[m].get('reads'),a[m]['file'])]+=1
print('changed fields:',dict(ch)); print('by file:',dict(files))
for (x,y,f),n in trans.items(): print(n, f, 'reads', x,'->',y)
EOF
members F 1272 C 1272 same set True
changed fields: {('reads',): 40}
by file: {'packages/kernel/tests/fault-oracle.test.ts': 38, 'packages/kernel/tests/fault-sweep.test.ts': 2}
38 packages/kernel/tests/fault-oracle.test.ts reads 6c457ed0e08586e97fd2700cc097d9bdf5cf821dfa2d566ff98739c22319577c -> f71b770119f1b0ac5d9f8cd614de9fe1faaff1a5fbab8a9c40e011d19e2823e5
2 packages/kernel/tests/fault-sweep.test.ts reads 0776db0412d6873011307025404d6852ea1995ffad6e749eee527a77fa0ff86f -> 5a2f2e0b9b194caa302297e9ae088eb4b7e709bc10a85ed91ec9e1c0827fe327
```

Every removed 64-hex string in `f807d557..C2` is a `reads` digest in `tests/fixtures/packet-tools/adoption.json`,
and each is replaced. No member identity is removed or added, no other field in `adoption.json` changes,
and no 64-hex string is removed from any other file in the diff.

From `git diff f807d5577f1ffdfdff7c614aaff4b6e002aaf089 d05f1b00aa9be360f5b4e199f0e8f02b95774dbd -- docs/development/work/K2.2/verification-b.json`,
`verification-b.json` changes in three places:

- `administrative_files`: `implementation-b-01.md` -> `implementation-b-02.md`.
- `preserve`: adds four entries pinned at `0cfc3606c901b2a85aaa30c36f1e89bab614c922` (`implementation-b-01.md`,
  `review-b-01.md`, `review-b-01`, `owner-choice-b-02.md`).
- `repository-tests` `minimum_counts.tests`: `5823` -> `5836`.

## 3. CI: Packet verify run `49015516762`

`gh run view` ran once (no polling), outside the sandbox so `gh` could read `~/.config/gh` and reach GitHub.

```text
$ gh run view 49015516762 --repo ArrokothI/arrokothi
✓ claude/k2.2b Packet verify · 49015516762
Triggered via workflow_dispatch about 2 hours ago

JOBS
✓ verify in 2h46m58s (ID 150764595841)

ANNOTATIONS
! Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/checkout@v4, actions/setup-node@v4, actions/setup-python@v5, actions/upload-artifact@v4. For more information see: https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/
verify: .github#2

ARTIFACTS
packet-verify-d05f1b00aa9be360f5b4e199f0e8f02b95774dbd
```

Artifact metadata, download, SHA-256 and extraction:

```text
$ gh api repos/ArrokothI/arrokothi/actions/runs/49015516762/artifacts --jq '.artifacts[] | {id,name,size_in_bytes,digest,expired,created_at,workflow_run}'
{
  "created_at": "2026-12-12T22:07:38Z",
  "digest": "sha256:eb6e069c9cf29fc7bb0805262d628ccc40df1b08cb58fcbcad2733123a6794a8",
  "expired": false,
  "id": 16640853465,
  "name": "packet-verify-d05f1b00aa9be360f5b4e199f0e8f02b95774dbd",
  "size_in_bytes": 3213335,
  "workflow_run": {
    "head_branch": "claude/k2.2b",
    "head_repository_id": 1340987912,
    "head_sha": "9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2",
    "id": 49015516762,
    "repository_id": 1340987912
  }
}

$ gh api repos/ArrokothI/arrokothi/actions/artifacts/16640853465/zip > <scratch>/packet-verify-d05f1b00.zip
$ shasum -a 256 packet-verify-d05f1b00.zip
eb6e069c9cf29fc7bb0805262d628ccc40df1b08cb58fcbcad2733123a6794a8  packet-verify-d05f1b00.zip

$ unzip -o -q packet-verify-d05f1b00.zip -d artifact && find artifact -maxdepth 2 && shasum -a 256 artifact/verify.json
artifact
artifact/summary.json
artifact/verify.json
artifact/run.txt
artifact/verify.stderr.log
6eb546e184675679ea324c9ee1365ea45e69ac802ea61473d55913c17783029e  artifact/verify.json

$ cat artifact/run.txt
revision=d05f1b00aa9be360f5b4e199f0e8f02b95774dbd
spec=docs/development/work/K2.2/verification-b.json
head=d05f1b00aa9be360f5b4e199f0e8f02b95774dbd
node=v26.10.0 npm=11.19.1 python=Python 3.13.18
runner=Linux x86_64 cpus=4
started=2026-12-12T19:21:02Z
finished=2026-12-12T22:07:37Z
exit=0
```

The downloaded artifact zip SHA-256 (`eb6e069c9cf29fc7bb0805262d628ccc40df1b08cb58fcbcad2733123a6794a8`)
equals the digest reported by the GitHub API. `workflow_run.head_sha` is `H2` (`9fcafa4c...`), and the
verified `revision` is `C2` (`d05f1b00...`).

Extraction from `artifact/verify.json`:

```text
$ python3 -c '
import json
d = json.load(open("<scratch>/artifact/verify.json"))
print("operation:", d["operation"])
print("revision:", d["revision"])
print("specification:", d["specification"])
print("result:", d["result"])
print("result_reuse:", d["result_reuse"])
print("acceptance:", d["acceptance"])
print("checks_total:", len(d["checks"]), "checks_passed:", sum(1 for c in d["checks"] if c.get("passed") is True))
for c in d["checks"]:
    r = c.get("result")
    nested = r.get("result") if isinstance(r, dict) else r
    counts = c.get("counts") or (r.get("counts") if isinstance(r, dict) else None)
    print(c["id"], "passed=" + str(c["passed"]), "exit=" + str(c.get("exit")), "status=" + str(c.get("status")), "nested_result=" + str(nested), "counts=" + (json.dumps(counts) if counts else "None"), sep="\t")
'
operation: verify
revision: d05f1b00aa9be360f5b4e199f0e8f02b95774dbd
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
repository-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 5836, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k21-effect-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 83, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k22a-contract-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 363, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
k22b-admission-tests	passed=True	exit=0	status=finished	nested_result=None	counts={"tests": 862, "fail": 0, "cancelled": 0, "skipped": 0, "todo": 0}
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
`environment.platform = "Linux-7.0.0-1020-azure-x86_64-with-glibc2.43"`, `area-gate` `advisory: true`
(`base: b251dfeac82863c7dba640b1aa0d8fa955755630`, `changed_paths: 78`, `open_origins: 0`), and
`profiles_not_run`: `live-provider` and `large-memory-timing`.

## 4. Probes at `C2`

### Procedure

```text
$ git checkout --detach d05f1b00aa9be360f5b4e199f0e8f02b95774dbd
HEAD is now at d05f1b00 K2.2b: refresh 40 derived read digests after the sweep description correction

$ export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"; which node; node --version; git rev-parse HEAD
/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node
v26.10.0
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd

... five commands from review-b-01.md "Independent probes" + supplementary per-mode runs ...

$ git switch claude/k2.2b
Previous HEAD position was d05f1b00 K2.2b: refresh 40 derived read digests after the sweep description correction
Switched to branch 'claude/k2.2b'
Your branch is up to date with 'origin/claude/k2.2b'.
```

The working tree was clean before detached checkout and after switching back to `claude/k2.2b`.

> [!NOTE]
> The first `controls.mjs` attempt ran inside the sandbox, which cannot read
> `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, so `PATH` fell through to
> `/opt/homebrew/bin/node` (v25.2.1). That output was discarded. Every probe output recorded below
> ran with `/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node` (v26.10.0),
> checked by `node --version` and `git rev-parse HEAD` in each invocation.

All five commands in review B-01's "Independent probes" section ran from the repository root with
`d=docs/development/work/K2.2/review-b-01`. Because `observations.mjs` and `reads.mjs` with no arguments
abort on the first failing child process (they assert the H-time survival behavior), their remaining
variants were also run individually using the per-mode commands from `implementation-b-02.md` §Validation;
those runs are labeled *supplementary*.

### Command 1: `node --no-warnings "$d/controls.mjs"` (exit 0)

```text
$ export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"; d=docs/development/work/K2.2/review-b-01; node --no-warnings "$d/controls.mjs"; echo "controls exit=$?"
cancel {
  live: 'may_have_acted',
  late: {
    withdrawn: false,
    reason: 'may_have_acted',
    attemptId: 'effect-attempt-105:effect-38:execution-5:app-a8:tenant-a9:report-1751:execution-5:app-a8:tenant-a9:report-17/activation-11:p1:1',
    receipt: {
      boundary: 'effect_admission',
      token: 'adm:execution-5:app-a8:tenant-a9:report-17:4',
      position: 4
    }
  },
  originalReceiptReturned: true
}
fail {
  live: 'may_have_acted',
  late: {
    withdrawn: false,
    reason: 'may_have_acted',
    attemptId: 'effect-attempt-105:effect-38:execution-5:app-a8:tenant-a9:report-1751:execution-5:app-a8:tenant-a9:report-17/activation-11:p1:1',
    receipt: {
      boundary: 'effect_admission',
      token: 'adm:execution-5:app-a8:tenant-a9:report-17:4',
      position: 4
    }
  },
  originalReceiptReturned: true
}
approve {
  inner: 'withdrawn',
  outer: { accepted: false, reason: 'withdrawn' },
  retained: [ 0, 1 ],
  calls: 0
}
withdraw {
  inner: 'approve',
  outer: {
    withdrawn: true,
    repeated: false,
    withdrawal: {
      effectId: 'effect-38:execution-5:app-a8:tenant-a9:report-1751:execution-5:app-a8:tenant-a9:report-17/activation-11:p',
      withdrawer: 'app-a',
      position: 5
    }
  },
  retained: [ 1, 1 ],
  calls: 0
}
attempt after withdrawal call false undefined adapter calls 0
contrary {
  inner: 'deny',
  outer: {
    accepted: true,
    repeated: true,
    consent: {
      effectId: 'effect-38:execution-5:app-a8:tenant-a9:report-1751:execution-5:app-a8:tenant-a9:report-17/activation-11:p',
      contract: 'sha256-2ee406ae419d7485dc5bd3e1b11ecfa3ff03adc65610c917ddaedaf76d329ae2',
      decision: 'deny',
      approver: 'app-a',
      position: 4,
      operation: 'publish_report',
      operationRevision: '2',
      account: null,
      resourceVersion: null,
      input: [Object]
    }
  },
  retained: [ 1, 0 ],
  calls: 0
}
equal epoch, foreign owner, wrapped owner all refused before check
factory {} accepted
factory { admission: undefined } RangeError
factory { admission: {} } RangeError
controls exit=0
```

In the terminal-path loop (`cancel`, `fail`), `controls.mjs` asserts `row.receipt === admitted.receipt`,
`row.attemptId === admitted.attemptId`, `view().withdrawals.length === 0` and
`env.spies.invoked.length === 1`; exit 0 shows all assertions held.

### Command 2: `node --no-warnings "$d/identity.mjs"` (exit 0)

```text
$ export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"; d=docs/development/work/K2.2/review-b-01; node --no-warnings "$d/identity.mjs"; echo "identity exit=$?"
B block and six vectors match, distinct two-Effect identities: 4096
account malformed_envelope
resourceVersion malformed_envelope
identity exit=0
```

### Command 3: `node --no-warnings "$d/observations.mjs"` (exit 1)

```text
$ export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"; d=docs/development/work/K2.2/review-b-01; node --no-warnings "$d/observations.mjs"; echo "observations exit=$?"
pairs 25/25 matched, AD-3 detected copy: false admitted: [
  'RV-PAIR.REGRANT.APPROVE',
  'RV-PAIR.APPROVE.REGRANT',
  'RV-PAIR.APPROVE.APPROVE'
]
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
+ actual - expected

+ 'threw: Values have same structure but are not reference-equal:\n' +
+   '\n' +
+   '{\n' +
+   "  boundary: 'effect_admission',\n" +
+   '  position: 5,\n' +
+   "  token: 'adm:execution-5:app-a8:tenant-a9:report-17:5'\n" +
+   '}\n'
- 'ans=attempted:handed_off@5; ctl=same@v2|approve@4; rows=1; vref=0; rec=v2/allow-report/needs-consent/4; cons=4; wd=-; ver=2; chk=1; inv=1; again=already_attempted@5; next=6; trace=0/4/2+/1|1/5/2+/1|1/6/2+/1|1/6/2+/1|0/6/2+/1; late=same; calls=1/1'

    at file:///Users/rex-shih/Documents/ArrokothI/arrokothi/docs/development/work/K2.2/review-b-01/observations.mjs:54:12
Error: Command failed: /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --no-warnings /Users/rex-shih/Documents/ArrokothI/arrokothi/docs/development/work/K2.2/review-b-01/observations.mjs copies
  status: 1
observations exit=1
```

Variant `copies` failed at `observations.mjs:54` (`assert.equal(result, MANIFEST.rows[id].observation)`),
on the first admitted pair (`RV-PAIR.REGRANT.APPROVE`). The parent stopped before invoking
`admissionVersion`, `reportVersion`, `T3`, `T4`, `count`, `stale`, `mint` or `append`.

**Supplementary** (`for mode in pairs copies admissionVersion reportVersion T3 T4 count stale mint append; do node --no-warnings "$d/observations.mjs" "$mode"; done`):

| Mode | Exit | Decisive output (trimmed) |
|---|---|---|
| `pairs` | 0 | `pairs 25/25 matched, AD-3 detected copy: false admitted: ['RV-PAIR.REGRANT.APPROVE', 'RV-PAIR.APPROVE.REGRANT', 'RV-PAIR.APPROVE.APPROVE']` |
| `copies` | 1 | `AssertionError` at `observations.mjs:54`: actual `'threw: Values have same structure but are not reference-equal: ... position: 5 ...'` vs expected `RV-PAIR.REGRANT.APPROVE` observation |
| `admissionVersion` | 1 | `AssertionError` at `observations.mjs:54` on `RV-PAIR.REGRANT.APPROVE`: actual `trace=0/4/2+/1\|1/5/2+/1\|0/6/2+/1\|1/6/2+/1\|0/6/2+/1` vs expected `trace=0/4/2+/1\|1/5/2+/1\|1/6/2+/1\|1/6/2+/1\|0/6/2+/1` (3rd segment `1/6` -> `0/6`; all other bytes equal) |
| `reportVersion` | 1 | `AssertionError` at `observations.mjs:54` on `RV-PAIR.REGRANT.APPROVE`: actual `trace=0/4/2+/1\|1/5/2+/1\|1/6/2+/1\|0/6/2+/1\|0/6/2+/1` vs expected `trace=0/4/2+/1\|1/5/2+/1\|1/6/2+/1\|1/6/2+/1\|0/6/2+/1` (4th segment `1/6` -> `0/6`; all other bytes equal) |
| `T3` | 0 | `ignoring T3 changes PG-ATT-INCOMP.c to admitted allows=A0 att=T3,T4 ver=3` |
| `T4` | 0 | `ignoring T4 changes PG-ATT-INCOMP.a to admitted allows=A0 att=T3,T4 ver=3` |
| `count` | 0 | `extra empty Outcomes 0 intent-collection visits 5` / `extra empty Outcomes 16 intent-collection visits 85` / `extra empty Outcomes 64 intent-collection visits 325` |
| `stale` | 0 | `stale no row, no invocation, next position 4` |
| `mint` | 0 | `mint no row, no invocation, next position 4` |
| `append` | 0 | `append no row, no invocation, next position 4` |

### Command 4: `node --no-warnings "$d/reads.mjs"` (exit 1)

```text
$ export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"; d=docs/development/work/K2.2/review-b-01; node --no-warnings "$d/reads.mjs"; echo "reads exit=$?"
Error: Command failed: /Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --no-warnings --import file:///Users/rex-shih/Documents/ArrokothI/arrokothi/docs/development/work/K2.2/review-b-01/reads.mjs --test --test-reporter=tap --test-name-pattern=^U: every unusable packages/kernel/tests/contract-admission.test.ts
  status: 1,
  output: [
    ...
    '# REVIEW observed caught getter: the contract accessor ran\n' +
    'not ok 1 - U: every unusable answer is contract_unavailable, records nothing and calls no adapter; a healthy port then admits once\n' +
    "  location: '/Users/rex-shih/Documents/ArrokothI/arrokothi/packages/kernel/tests/contract-admission.test.ts:246:1'\n" +
    '    contract-accessor\n' +
    '    +   contract: 1,\n' +
    '    -   contract: 0,\n' +
    '        descriptor: 0,\n' +
    '        get: 0,\n' +
    ...
  ]
reads exit=1
```

The first child (`U`) exited 1, so the parent's `execFileSync` threw before running the second child
(`DB01-CHK-04`).

**Supplementary** (the two child commands from `implementation-b-02.md`, plus unmodified controls):

```text
$ K22B_REVIEW_READS_CHILD=1 node --no-warnings --import "./$d/reads.mjs" --test --test-reporter=tap --test-name-pattern="^U: every unusable" packages/kernel/tests/contract-admission.test.ts
# REVIEW observed caught getter: the contract accessor ran
not ok 1 - U: every unusable answer is contract_unavailable, records nothing and calls no adapter; a healthy port then admits once
    contract-accessor
# tests 1
# pass 0
# fail 1
# cancelled 0
# skipped 0
# todo 0
U child exit=1

$ K22B_REVIEW_READS_CHILD=1 node --no-warnings --import "./$d/reads.mjs" --test --test-reporter=tap --test-name-pattern="DB01-CHK-04: a port" packages/kernel/tests/effects-dispatch.test.ts
# REVIEW check reread, different: true
# REVIEW invoke reread, different: true
    not ok 1 - DB01-CHK-04: a port or adapter method replaced after installation is never read or called
      location: '/Users/rex-shih/Documents/ArrokothI/arrokothi/packages/kernel/tests/effects-dispatch.test.ts:222:3'
        Expected values to be strictly deep-equal:
        + [
        +   'check',
        +   'invoke'
        + ]
        - []
not ok 1 - design 02 § 5: the admission re-entry guard is finite
# tests 1
# pass 0
# fail 1
# cancelled 0
# skipped 0
# todo 0
DB01 child exit=1

$ node --test --test-reporter=tap --test-name-pattern="^U: every unusable" packages/kernel/tests/contract-admission.test.ts
# tests 1 / # pass 1 / # fail 0 (exit=0)

$ node --test --test-reporter=tap --test-name-pattern="DB01-CHK-04: a port" packages/kernel/tests/effects-dispatch.test.ts
# tests 1 / # pass 1 / # fail 0 (exit=0)
```

### Command 5: `python3 -B "$d/fixtures.py"` (exit 0)

```text
$ d=docs/development/work/K2.2/review-b-01; python3 -B "$d/fixtures.py"; echo "fixtures exit=$?"
Counter({'admission': 708, 'tests/conformance/architecture/kernel-landing-zone.test.ts': 378, 'unchanged': 143, 'packages/kernel/tests/fault-oracle.test.ts': 38, 'also reasons': 36, 'both': 3, 'packages/kernel/tests/fault-sweep.test.ts': 2})
Four unread holds appended. Source list, family counts and single re-anchor match.
fixtures exit=0
```

`fixtures.py` hard-codes `B = "b251dfeac82863c7dba640b1aa0d8fa955755630"` and
`C = "f807d5577f1ffdfdff7c614aaff4b6e002aaf089"` and reads both via `git show`. It does not read `C2`.

### Findings: review B-01 required observation vs probe output at `C2`

| Finding | Observation required by review B-01 (quoted) | Probe output at `C2` | Mark |
|---|---|---|---|
| K22B-R01-01 | Table "Required after the nested call": approve / withdraw -> `"Answer withdrawn"`; withdraw / approve -> `"Retain approval at 4 and withdrawal at 5, block send"`; approve / deny same contract -> `"Return the original denial object as repeated"`. | `controls.mjs`: `approve` -> `outer: { accepted: false, reason: 'withdrawn' }`, `retained: [ 0, 1 ]`, `calls: 0`. `withdraw` -> `outer: { withdrawn: true, repeated: false, withdrawal: { ..., position: 5 } }`, `retained: [ 1, 1 ]`, `calls: 0`, then `attempt after withdrawal call false undefined adapter calls 0`. `contrary` -> `outer: { accepted: true, repeated: true, consent: { ..., decision: 'deny', position: 4, ... } }`, `retained: [ 1, 0 ]`, `calls: 0`. No throw. | **MATCH** (on printed fields; note `controls.mjs` prints retained consent count `1` rather than the approval's position, and does not check `outer.consent === inner.consent` by reference) |
| K22B-R01-02 | `"The live control returns may_have_acted with that receipt."` / Required outcome: `"preserve the post-admission answer with the original attempt ID and receipt across terminal transitions. Keep the non-admitted terminal case, no extra writes and no new send."` | `controls.mjs`: for both `cancel` and `fail`, `live: 'may_have_acted'`, `late: { withdrawn: false, reason: 'may_have_acted', attemptId: 'effect-attempt-105:...', receipt: { boundary: 'effect_admission', token: 'adm:...:4', position: 4 } }`, `originalReceiptReturned: true`. Assertions on `row.attemptId === admitted.attemptId`, `withdrawals.length === 0`, `invoked.length === 1` passed (exit 0). | **MATCH** (note the non-admitted terminal case is not in `controls.mjs`) |
| K22B-R01-03 | `"Reject present non-text coordinates and the named retired option."` (H observation: own `undefined` accepted and replayed; `"the internal factory accepts an own admission: undefined"`.) | `identity.mjs`: `B block and six vectors match, distinct two-Effect identities: 4096`, `account malformed_envelope`, `resourceVersion malformed_envelope`. `controls.mjs`: `factory {} accepted`, `factory { admission: undefined } RangeError`, `factory { admission: {} } RangeError`. | **MATCH** |
| K22B-R01-04 | `"Make the three variants distinguishable in the required evidence without exposing a new public API."` (H observation: under `copies`, `admissionVersion` or `reportVersion`, `"all 25 pair observations still match"`.) | Command 3: `pairs 25/25 matched`, then `copies` fails `observations.mjs:54` on `RV-PAIR.REGRANT.APPROVE` (`threw: Values have same structure but are not reference-equal`), exit 1. Supplementary: `admissionVersion` fails line 54 (trace segment 3: `1/6` -> `0/6`), exit 1; `reportVersion` fails line 54 (trace segment 4: `1/6` -> `0/6`), exit 1. | **MATCH** (`admissionVersion` and `reportVersion` from supplementary per-mode runs) |
| K22B-R01-05 | `"Both injected variants must fail their corresponding tests."` | Command 4: `U` child fails (`not ok 1 - U: ...`, `contract: 1` vs `0`), exit 1. Supplementary: `DB01-CHK-04` child fails (`not ok 1 - DB01-CHK-04: ...`, `+ ['check', 'invoke'] - []`), exit 1. Each reports `# fail 1`. Both pass unmodified (`# pass 1`, exit 0). | **MATCH** (`DB01-CHK-04` from supplementary child run) |
| K22B-R01-06 | `"Reconcile the cumulative changed-test list with the map in the next report ... Identify the new observation or retired mechanism for each. Correct the completion label, count of renamed classes and derived-field explanation."` | `fixtures.py` compares hard-coded `B` and `f807d557` via `git show`; it reads neither `C2` nor `implementation-b-02.md`. | **NOT COVERED BY A PROBE** |
| K22B-R01-07 | `"Account for Outcome visits and baseline collection work, coordinator guard depth and actual text lengths in 002 and L-58 ... A corrected bound suffices. No timing promise or new index is required."` | Supplementary `observations.mjs count`: `extra empty Outcomes 0 intent-collection visits 5`, `16 ... 85`, `64 ... 325` (same counts as at H). No probe inspects `002` or `L-58` text. | **NOT COVERED BY A PROBE** (runtime visit counts recorded above for reference) |
| K22B-R01-08 | `"Update current plan, factory, receipt and check descriptions. Distinguish the internal admission boundary from the public union ... verify current cross-references against actual plans and AD-4B."` | No probe reads these prose/comment descriptions. | **NOT COVERED BY A PROBE** |

Additional probe outputs not tied to a finding: `controls.mjs` printed `equal epoch, foreign owner, wrapped owner all refused before check`; supplementary `observations.mjs` printed `T3`/`T4` admitting their forbidden cases and `stale`/`mint`/`append` leaving `no row, no invocation, next position 4`.

## 5. Tests that `implementation-b-02.md` says close each finding

Source: the "Review B-01 dispositions" table and the `K22B-SELF-02-01` paragraph of
`docs/development/work/K2.2/implementation-b-02.md`.

### Prefix-to-file registration, existence at `C2`, and verification-spec coverage

```text
$ git grep -n "familyCases(" d05f1b00aa9be360f5b4e199f0e8f02b95774dbd -- packages/kernel/tests
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-ablation.test.ts:205:for (const { name, run } of familyCases(RUNS, ["ABL-"])) test(name, run);
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-consent.test.ts:14:for (const { name, run } of familyCases(ADMISSION_RUNS, ["CS-", "WD-"])) test(name, run);
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-family.ts:23:export function familyCases(runs: Readonly<Record<string, () => string>>, prefixes: readonly string[]): readonly FamilyCase[] {
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-matrix.test.ts:14:for (const { name, run } of familyCases(ADMISSION_RUNS, ["RV-", "DE-"])) test(name, run);
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-policy.test.ts:14:for (const { name, run } of familyCases(ADMISSION_RUNS, ["PG-"])) test(name, run);
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-record.test.ts:14:for (const { name, run } of familyCases(ADMISSION_RUNS, ["AD-", "CI-"])) test(name, run);

$ git grep -n -E 'id: "ABL-B1[234]"' d05f1b00aa9be360f5b4e199f0e8f02b95774dbd -- packages/kernel/tests/admission-ablation.test.ts
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-ablation.test.ts:139:    id: "ABL-B12", file: "coordinator.ts", row: "RV-PAIR.APPROVE.APPROVE",
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-ablation.test.ts:145:    id: "ABL-B13", file: "state.ts", row: "RV-PAIR.APPROVE.APPROVE",
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/admission-ablation.test.ts:149:    id: "ABL-B14", file: "state.ts", row: "RV-PAIR.APPROVE.APPROVE",

$ git grep -n -E 'test\("U: every unusable|DB01-CHK-04: a port' d05f1b00aa9be360f5b4e199f0e8f02b95774dbd -- packages/kernel/tests
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/contract-admission.test.ts:246:test("U: every unusable answer is contract_unavailable, records nothing and calls no adapter; a healthy port then admits once"
d05f1b00aa9be360f5b4e199f0e8f02b95774dbd:packages/kernel/tests/effects-dispatch.test.ts:222:  test("DB01-CHK-04: a port or adapter method replaced after installation is never read or called", () => {
```

Manifest rows and `verification-b.json` checks read directly from `C2`:

```text
$ python3 -c '
import json, subprocess
C = "d05f1b00aa9be360f5b4e199f0e8f02b95774dbd"
m = json.loads(subprocess.check_output(["git", "show", C + ":packages/kernel/tests/admission-cases.json"]))["rows"]
controls = ["REVOKE", "REGRANT", "WITHDRAW", "APPROVE", "CLAIM"]
rv_pairs = [f"RV-PAIR.{a}.{b}" for a in controls for b in controls]
print("RV-PAIR manifest count:", sum(1 for k in rv_pairs if k in m), "of", len(rv_pairs))
for k in ["CS-NS-approve-withdraw", "CS-NS-withdraw-approve", "CS-NS-approve-deny", "WD-LATE-cancel", "WD-LATE-fail", "WD-ENDED", "WD-HIDDEN", "CI-PRESENCE-account", "CI-PRESENCE-resourceVersion", "AD-RETIRED", "ABL-B12", "ABL-B13", "ABL-B14", "AD-HISTORY", "DE-PRE-CREATE", "AD-4B"]:
    print(f"{k}: in_manifest={k in m}")
spec = json.loads(subprocess.check_output(["git", "show", C + ":docs/development/work/K2.2/verification-b.json"]))
targets = [
    "packages/kernel/tests/admission-consent.test.ts",
    "packages/kernel/tests/admission-record.test.ts",
    "packages/kernel/tests/admission-matrix.test.ts",
    "packages/kernel/tests/admission-ablation.test.ts",
    "packages/kernel/tests/contract-admission.test.ts",
    "packages/kernel/tests/effects-dispatch.test.ts",
]
for t in targets:
    runners = []
    for c in spec["checks"]:
        if t in c.get("argv", []):
            runners.append(c["id"] + " (argv)")
        if "packages/kernel/tests/*.test.ts" in c.get("catalog", {}).get("globs", []):
            runners.append(c["id"] + " (glob)")
    print(f"{t} -> {runners}")
'
RV-PAIR manifest count: 25 of 25
CS-NS-approve-withdraw: in_manifest=True
CS-NS-withdraw-approve: in_manifest=True
CS-NS-approve-deny: in_manifest=True
WD-LATE-cancel: in_manifest=True
WD-LATE-fail: in_manifest=True
WD-ENDED: in_manifest=True
WD-HIDDEN: in_manifest=True
CI-PRESENCE-account: in_manifest=True
CI-PRESENCE-resourceVersion: in_manifest=True
AD-RETIRED: in_manifest=True
ABL-B12: in_manifest=True
ABL-B13: in_manifest=True
ABL-B14: in_manifest=True
AD-HISTORY: in_manifest=True
DE-PRE-CREATE: in_manifest=True
AD-4B: in_manifest=True
packages/kernel/tests/admission-consent.test.ts -> ['repository-tests (glob)', 'k22b-admission-tests (argv)']
packages/kernel/tests/admission-record.test.ts -> ['repository-tests (glob)', 'k22b-admission-tests (argv)']
packages/kernel/tests/admission-matrix.test.ts -> ['repository-tests (glob)', 'k22b-admission-tests (argv)']
packages/kernel/tests/admission-ablation.test.ts -> ['repository-tests (glob)', 'k22b-admission-tests (argv)']
packages/kernel/tests/contract-admission.test.ts -> ['repository-tests (glob)', 'k22a-contract-tests (argv)']
packages/kernel/tests/effects-dispatch.test.ts -> ['repository-tests (glob)', 'k21-effect-tests (argv)']
```

`ADMISSION_RUNS` runner-key confirmation (`packages/` and `tests/` are identical at `C2` and `H2`):

```text
$ export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"; git diff --quiet d05f1b00aa9be360f5b4e199f0e8f02b95774dbd HEAD -- packages tests; echo "C2..HEAD packages+tests diff-quiet exit=$?"; node --no-warnings --input-type=module -e '
import { MANIFEST, ADMISSION_RUNS } from "./packages/kernel/tests/admission-runs.ts";
const ids = ["CS-NS-approve-withdraw", "CS-NS-withdraw-approve", "CS-NS-approve-deny", "WD-LATE-cancel", "WD-LATE-fail", "WD-ENDED", "WD-HIDDEN", "CI-PRESENCE-account", "CI-PRESENCE-resourceVersion", "AD-RETIRED", "AD-HISTORY", "DE-PRE-CREATE", "AD-4B"];
for (const id of ids) console.log(id, "manifest:", Object.hasOwn(MANIFEST.rows, id), "runner:", Object.hasOwn(ADMISSION_RUNS, id));
const ctl = ["REVOKE", "REGRANT", "WITHDRAW", "APPROVE", "CLAIM"];
const pairs = ctl.flatMap(a => ctl.map(b => `RV-PAIR.${a}.${b}`));
console.log("RV-PAIR total:", pairs.length, "in_manifest:", pairs.filter(id => Object.hasOwn(MANIFEST.rows, id)).length, "in_runner:", pairs.filter(id => Object.hasOwn(ADMISSION_RUNS, id)).length);
'
C2..HEAD packages+tests diff-quiet exit=0
CS-NS-approve-withdraw manifest: true runner: true
CS-NS-withdraw-approve manifest: true runner: true
CS-NS-approve-deny manifest: true runner: true
WD-LATE-cancel manifest: true runner: true
WD-LATE-fail manifest: true runner: true
WD-ENDED manifest: true runner: true
WD-HIDDEN manifest: true runner: true
CI-PRESENCE-account manifest: true runner: true
CI-PRESENCE-resourceVersion manifest: true runner: true
AD-RETIRED manifest: true runner: true
AD-HISTORY manifest: true runner: true
DE-PRE-CREATE manifest: true runner: true
AD-4B manifest: true runner: true
RV-PAIR total: 25 in_manifest: 25 in_runner: 25
```

### Per-finding test map

| Finding | Tests named in `implementation-b-02.md` | Exists at `C2` | Test file | `verification-b.json` checks that run it |
|---|---|---|---|---|
| K22B-R01-01 | `CS-NS-*` (`CS-NS-approve-withdraw`, `CS-NS-withdraw-approve`, `CS-NS-approve-deny`) | yes (manifest + `ADMISSION_RUNS`) | `packages/kernel/tests/admission-consent.test.ts` | `k22b-admission-tests`, `repository-tests` |
| K22B-R01-02 | `WD-LATE-cancel`, `WD-LATE-fail`, `WD-ENDED`, `WD-HIDDEN` | yes (manifest + `ADMISSION_RUNS`) | `packages/kernel/tests/admission-consent.test.ts` | `k22b-admission-tests`, `repository-tests` |
| K22B-R01-03 | `CI-PRESENCE-*` (`CI-PRESENCE-account`, `CI-PRESENCE-resourceVersion`), `AD-RETIRED` | yes (manifest + `ADMISSION_RUNS`) | `packages/kernel/tests/admission-record.test.ts` | `k22b-admission-tests`, `repository-tests` |
| K22B-R01-04 | `RV-PAIR` (25 rows) | yes (25/25 manifest + `ADMISSION_RUNS`) | `packages/kernel/tests/admission-matrix.test.ts` | `k22b-admission-tests`, `repository-tests` |
| K22B-R01-04 | `B12–14` (`ABL-B12`, `ABL-B13`, `ABL-B14`, targeting `RV-PAIR.APPROVE.APPROVE`) | yes (manifest + `ABLATIONS` lines 139–149) | `packages/kernel/tests/admission-ablation.test.ts` | `k22b-admission-tests`, `repository-tests` |
| K22B-R01-05 | `U` | yes (line 246) | `packages/kernel/tests/contract-admission.test.ts` | `k22a-contract-tests`, `repository-tests` |
| K22B-R01-05 | `DB01-CHK-04` | yes (line 222) | `packages/kernel/tests/effects-dispatch.test.ts` | `k21-effect-tests`, `repository-tests` |
| K22B-R01-06 | None named (cites the cumulative map in `implementation-b-02.md` and `fixtures.py`) | — | — | — |
| K22B-R01-07 | `AD-HISTORY` | yes (manifest + `ADMISSION_RUNS`) | `packages/kernel/tests/admission-record.test.ts` | `k22b-admission-tests`, `repository-tests` |
| K22B-R01-08 | `DE-PRE-CREATE`, `AD-4B` (cited in the Probe result column; notes no separate prose script) | yes (manifest + `ADMISSION_RUNS`) | `packages/kernel/tests/admission-matrix.test.ts` (`DE-`), `packages/kernel/tests/admission-record.test.ts` (`AD-`) | `k22b-admission-tests`, `repository-tests` |
| K22B-SELF-02-01 (additional) | Both `WD-LATE` rows (`WD-LATE-cancel`, `WD-LATE-fail`) | yes (manifest + `ADMISSION_RUNS`) | `packages/kernel/tests/admission-consent.test.ts` | `k22b-admission-tests`, `repository-tests` |

In Packet verify run `49015516762` at `C2`, `k22b-admission-tests` (862), `k22a-contract-tests` (363),
`k21-effect-tests` (83) and `repository-tests` (5836) all reported `passed: true` and `fail: 0` (§3).

## Steps not completed as written / notes

- **Step 4, Commands 3 and 4:** Running `observations.mjs` and `reads.mjs` with no arguments stops at
  the first failing child (`copies` and `U`, respectively) because those scripts assert H's old survival
  behavior. All remaining variants (`admissionVersion`, `reportVersion`, `T3`, `T4`, `count`, `stale`,
  `mint`, `append`, and `DB01-CHK-04`) were run individually as supplementary commands and recorded above.
- **Step 4, Node binary:** The first `controls.mjs` invocation ran inside the sandbox where
  `~/.local/share/arrokothi` is inaccessible and fell back to Homebrew Node v25.2.1; that output was
  discarded and every probe was run with Node v26.10.0 from
  `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`.
- **Push:** Held pending owner permission; branch `antigravity/k2.2b-review-02-facts` is committed locally
  from `H2` (`9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2`).
