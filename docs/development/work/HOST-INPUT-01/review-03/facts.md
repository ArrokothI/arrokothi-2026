# HOST-INPUT-01 — Review 03 facts

## Collector identity and scope

- **Product:** Antigravity
- **Model:** Gemini 4 Neon
- **Effort setting:** Extra High (XHigh)
- **Date / Host:** 2026-12-14, macOS (Darwin arm64)
- **Repository:** `/Users/rex-shih/Documents/ArrokothI/arrokothi` (no extra clones; nothing read under `~/.claude/projects`)
- **Node:** `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node` (`v26.10.0`)
- **Role:** Fact collection only (no verdict, no severities, no fixes).

### Target coordinates

| Symbol | Value |
|---|---|
| `PACKET` | `HOST-INPUT-01` |
| `REVIEW` | `03` |
| `PREV_C` | `49617b6ac59df1e27068969a49dbf1feb5d4c309` |
| `NEW_C` | `41c7a3955b8a02f76470aa3e6521e9dda9878bd8` |
| `NEW_H` | `fe83d42ecc65f9c3d1e5ba1cc005b61f36397527` |
| `BASE` | `50b394ca6f5ad12cabe237ebbccfd514e2292e8c` |
| `RUN` | `49360038563` |
| `BRANCH` | `claude/host-input-01` |
| `SPEC` | `docs/development/work/HOST-INPUT-01/verification.json` |
| `WORKDIR` | `docs/development/work/HOST-INPUT-01` |
| `REPORT` | `implementation-03.md` |
| `FACTS_BRANCH` | `antigravity/host-input-01-review-03-facts` |

### Governing documents read at `NEW_H`

- [owner-choice-06.md](../owner-choice-06.md)
- [review-02.md](../review-02.md)
- [implementation-03.md](../implementation-03.md)
- [design-03.md](../design-03.md)
- [verification.json](../verification.json)

---

## 1. Ancestry and `NEW_C..NEW_H`

Command:

```bash
git merge-base --is-ancestor 50b394ca6f5ad12cabe237ebbccfd514e2292e8c 41c7a3955b8a02f76470aa3e6521e9dda9878bd8; echo "BASE->NEW_C exit=$?"
git merge-base --is-ancestor 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 fe83d42ecc65f9c3d1e5ba1cc005b61f36397527; echo "NEW_C->NEW_H exit=$?"
git rev-list --parents -n 1 fe83d42ecc65f9c3d1e5ba1cc005b61f36397527
git diff --name-status 41c7a3955b8a02f76470aa3e6521e9dda9878bd8..fe83d42ecc65f9c3d1e5ba1cc005b61f36397527
```

Output:

```text
BASE->NEW_C exit=0
NEW_C->NEW_H exit=0
fe83d42ecc65f9c3d1e5ba1cc005b61f36397527 41c7a3955b8a02f76470aa3e6521e9dda9878bd8
M	docs/development/007-work-packets.md
A	docs/development/work/HOST-INPUT-01/implementation-03.md
```

- `BASE` is an ancestor of `NEW_C`: **yes** (exit 0).
- `NEW_C` is an ancestor of `NEW_H`: **yes** (exit 0), and is `NEW_H`'s sole parent.
- Files changed in `NEW_C..NEW_H`: only `docs/development/007-work-packets.md` (`M`) and `docs/development/work/HOST-INPUT-01/implementation-03.md` (`A`).

Commit log `PREV_C..NEW_H`:

```bash
git log --oneline 49617b6ac59df1e27068969a49dbf1feb5d4c309..fe83d42ecc65f9c3d1e5ba1cc005b61f36397527
```

```text
fe83d42e (HEAD -> claude/host-input-01, origin/claude/host-input-01) HOST-INPUT-01: implementation report 03 and the 007 row for C3 41c7a395 (WAITING_FOR_REVIEW)
41c7a395 HOST-INPUT-01: the schema test compares an accepted copy as { ok: true }
66a27783 HOST-INPUT-01: register entry for host-input.claim-controls; verification spec for round 3
0c0e412a HOST-INPUT-01: records aligned with design 03's claim table
2567f7fd HOST-INPUT-01: the schema test observes every port method, the whole envelope, the owner and each position's kind
90cf76ac HOST-INPUT-01: round 3 expected observations (registry case host-input.claim-controls, controls probe)
8eca38ab HOST-INPUT-01: design 03 (round 3 claim table, before any round-3 change)
50b394ca HOST-INPUT-01: owner choice 06 (stop and redesign after review 02: refined finishable claim; round 3)
7c30be0b (origin/codex/host-input-01-review-02, codex/host-input-01-review-02) HOST-INPUT-01 review 02: request changes at b0cb06ec and hold for owner decision
b0cb06ec HOST-INPUT-01: report 02 and the 007 row revised for C2 49617b6a (WAITING_FOR_REVIEW)
```

---

## 2. `PREV_C..NEW_C` diff

### File list with stat

Command:

```bash
git diff --stat=200 49617b6ac59df1e27068969a49dbf1feb5d4c309..41c7a3955b8a02f76470aa3e6521e9dda9878bd8
```

Output (exit 0):

```text
 docs/development/002-implemented-kernel-baseline.md       |  47 +++++---
 docs/development/007-work-packets.md                      |   2 +-
 docs/development/work/HOST-INPUT-01/brief-03.md           |  35 ++++++
 docs/development/work/HOST-INPUT-01/design-03.md          | 130 ++++++++++++++++++++
 docs/development/work/HOST-INPUT-01/implementation-02.md  |  72 +++++++----
 docs/development/work/HOST-INPUT-01/owner-choice-06.md    |  53 ++++++++
 docs/development/work/HOST-INPUT-01/review-02.md          | 243 +++++++++++++++++++++++++++++++++++++
 docs/development/work/HOST-INPUT-01/review-02/poison.mjs  |  29 +++++
 docs/development/work/HOST-INPUT-01/review-02/probe.mjs   |  67 +++++++++++
 docs/development/work/HOST-INPUT-01/round-03/controls.mjs |  46 +++++++
 docs/development/work/HOST-INPUT-01/verification.json     |  33 ++++-
 mental-model/concepts/values.md                           |   5 +-
 packages/kernel/src/host-input.ts                         |  17 +--
 packages/kernel/tests/host-input-map.json                 |  22 +++-
 packages/kernel/tests/host-input-schema.test.ts           | 154 +++++++++++++++++-------
 tests/fixtures/packet-tools/adoption.json                 |  12 ++
 tests/fixtures/packet-tools/coverage.json                 |  27 ++++-
 tests/fixtures/packet-tools/mutations.json                | 886 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 18 files changed, 1790 insertions(+), 90 deletions(-)
```

### Protected paths check

Command:

```bash
git diff --name-status 49617b6ac59df1e27068969a49dbf1feb5d4c309..41c7a3955b8a02f76470aa3e6521e9dda9878bd8 -- tests/conformance/k0 tests/conformance/k0-candidate packages/kernel/package.json package-lock.json
```

Output (exit 0): *(empty — no changes in any of those four paths).*

### 64-hex identity strings removed from tests

Commands:

```bash
git diff -U0 49617b6ac59df1e27068969a49dbf1feb5d4c309..41c7a3955b8a02f76470aa3e6521e9dda9878bd8 -- tests packages/kernel/tests | grep -E '^-[^-]' | grep -E '[0-9a-fA-F]{64}' || echo "NO_MATCHES"
git diff -U0 49617b6ac59df1e27068969a49dbf1feb5d4c309..41c7a3955b8a02f76470aa3e6521e9dda9878bd8 | grep -E '^-[^-]' | grep -E '[0-9a-fA-F]{64}' || echo "NO_MATCHES"
```

Output (exit 0 for both):

```text
NO_MATCHES
NO_MATCHES
```

No 64-hex identity strings were removed from tests (or anywhere else in `PREV_C..NEW_C`).

---

## 3. CI run `49360038563` and verification artifact

### `gh run view`

Command (run once):

```bash
gh run view 49360038563
```

Output (exit 0):

```text
✓ claude/host-input-01 Packet verify · 49360038563
Triggered via workflow_dispatch about 2 hours ago

JOBS
✓ verify in 2h6m1s (ID 151904290933)

ANNOTATIONS
! Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/checkout@v4, actions/setup-node@v4, actions/setup-python@v5, actions/upload-artifact@v4. For more information see: https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/
verify: .github#2


ARTIFACTS
packet-verify-41c7a3955b8a02f76470aa3e6521e9dda9878bd8

For more information about the job, try: gh run view --job=151904290933
View this run on GitHub: https://github.com/ArrokothI/arrokothi/actions/runs/49360038563
```

### Artifact download, metadata and SHA-256

Commands:

```bash
gh api repos/ArrokothI/arrokothi/actions/runs/49360038563/artifacts
gh run download 49360038563 --dir <scratch>/ci-49360038563
gh api repos/ArrokothI/arrokothi/actions/artifacts/16804209347/zip > <scratch>/artifact-16804209347.zip
shasum -a 256 <scratch>/artifact-16804209347.zip <scratch>/ci-49360038563/packet-verify-41c7a3955b8a02f76470aa3e6521e9dda9878bd8/* docs/development/work/HOST-INPUT-01/verification.json
```

Artifact metadata (key lines):

```json
{
  "id": 16804209347,
  "name": "packet-verify-41c7a3955b8a02f76470aa3e6521e9dda9878bd8",
  "size_in_bytes": 3501880,
  "digest": "sha256:3b23287795dc552ce6c0d49c9853170216b3168245c2c2069e7fe8e36cb4971a",
  "workflow_run": {
    "id": 49360038563,
    "head_branch": "claude/host-input-01",
    "head_sha": "fe83d42ecc65f9c3d1e5ba1cc005b61f36397527"
  }
}
```

SHA-256 digests:

| File | SHA-256 |
|---|---|
| Artifact `16804209347` ZIP (`packet-verify-41c7a3955b8a02f76470aa3e6521e9dda9878bd8`) | `3b23287795dc552ce6c0d49c9853170216b3168245c2c2069e7fe8e36cb4971a` (matches GitHub API `digest`) |
| `verify.json` | `081d15f6b7739c3e658a7ecdd0a4dc6624895c714f9bd1da7653e65d4e8d01ef` |
| `summary.json` | `342ec5fce4914bd85400a3a610572695af68467efb8122189f419eac7cbf00c1` |
| `run.txt` | `ef9d27a73986e102f343390e8653b447251bee70db8c41aa13a311558f2fe0ac` |
| `verify.stderr.log` | `347ac43ffa7e5dabfe3e402db946db67e8e1bbec31f421545c8191a9daba2638` |
| `docs/development/work/HOST-INPUT-01/verification.json` | `f4b98c645dd0c058d2f8692fe5bd048f39a3e7b610ece70bd74ebbe5f9c3e511` |

`run.txt`:

```text
revision=41c7a3955b8a02f76470aa3e6521e9dda9878bd8
spec=docs/development/work/HOST-INPUT-01/verification.json
head=41c7a3955b8a02f76470aa3e6521e9dda9878bd8
node=v26.10.0 npm=11.19.1 python=Python 3.13.18
runner=Linux x86_64 cpus=4
started=2026-12-14T18:26:13Z
finished=2026-12-14T20:31:44Z
exit=0
```

### `verify.json` summary

Command:

```bash
python3 - <<'EOF'
import json
p = "<scratch>/ci-49360038563/packet-verify-41c7a3955b8a02f76470aa3e6521e9dda9878bd8/verify.json"
with open(p) as f:
    d = json.load(f)
print("operation:", d.get("operation"))
print("revision:", d.get("revision"))
print("specification:", d.get("specification"))
print("result:", d.get("result"))
print("result_reuse:", d.get("result_reuse"))
print("acceptance:", d.get("acceptance"))
print("checks:", len(d["checks"]))
for c in d["checks"]:
    r = c.get("result")
    res_label = r.get("result") if isinstance(r, dict) else r
    print(f"  {c['id']:26s} passed={str(c.get('passed')):5s} result={str(res_label):22s} counts={c.get('counts')}")
EOF
```

Output (exit 0):

```text
operation: verify
revision: 41c7a3955b8a02f76470aa3e6521e9dda9878bd8
specification: docs/development/work/HOST-INPUT-01/verification.json
result: checks_passed
result_reuse: False
acceptance: not evaluated
checks: 24
  tool-tests                 passed=True  result=None                   counts={'tests': 777}
  inventory                  passed=True  result=provenance_verified    counts=None
  adoption                   passed=True  result=mappings_complete      counts=None
  dimensions                 passed=True  result=coverage_reported      counts=None
  registered-mutants         passed=True  result=selected_cases_passed  counts=None
  refusal-mutants            passed=True  result=selected_cases_passed  counts=None
  value-cost-mutants         passed=True  result=selected_cases_passed  counts=None
  refusal-census             passed=True  result=None                   counts={}
  oracle-census              passed=True  result=None                   counts={}
  typecheck                  passed=True  result=None                   counts={}
  repository-tests           passed=True  result=None                   counts={'tests': 5996, 'fail': 0, 'cancelled': 0, 'skipped': 0, 'todo': 0}
  k21-effect-tests           passed=True  result=None                   counts={'tests': 83, 'fail': 0, 'cancelled': 0, 'skipped': 0, 'todo': 0}
  k22a-contract-tests        passed=True  result=None                   counts={'tests': 351, 'fail': 0, 'cancelled': 0, 'skipped': 0, 'todo': 0}
  k22b-admission-tests       passed=True  result=None                   counts={'tests': 861, 'fail': 0, 'cancelled': 0, 'skipped': 0, 'todo': 0}
  host-input-tests           passed=True  result=None                   counts={'tests': 1058, 'fail': 0, 'cancelled': 0, 'skipped': 0, 'todo': 0}
  host-input-map             passed=True  result=None                   counts={'tests': 5, 'fail': 0, 'cancelled': 0, 'skipped': 0, 'todo': 0}
  archive-tests              passed=True  result=None                   counts={'tests': 4, 'fail': 0, 'cancelled': 0, 'skipped': 0, 'todo': 0}
  kernel-sweeps              passed=True  result=None                   counts={}
  race-search                passed=True  result=None                   counts={}
  value-cost-dimensions      passed=True  result=None                   counts={}
  value-cost-continuations   passed=True  result=None                   counts={}
  example-tests              passed=True  result=None                   counts={'tests': 18, 'fail': 0, 'cancelled': 0, 'skipped': 0, 'todo': 0}
  builder-docs               passed=True  result=None                   counts={}
  area-gate                  passed=True  result=reported               counts=None
```

Additional check payload counts from `verify.json`:

- `revision` equals `NEW_C` (`41c7a3955b8a02f76470aa3e6521e9dda9878bd8`); `specification` equals `SPEC` (`docs/development/work/HOST-INPUT-01/verification.json`).
- `inventory`: `artifact: 208`, `mention: 1333`, `additional: 8`.
- `adoption`: `origins: 1549`, `counterexamples: 619`, `families: 26`, `members: 415`, `suite_targets: 76`, `preserved: 23`, `kills: 0`.
- `registered-mutants`: 322 cases, 392 mutations, `counts: {'killed': 392}`.
- `refusal-mutants`: 358 cases, 358 mutations, `counts: {'killed': 358}`.
- `value-cost-mutants`: 18 cases, 237 mutations, `counts: {'killed': 237}`.
- `kernel-sweeps`:
  - `EXIT INVENTORY: 67 exits, 67 taken, 0 violations`
  - `FAULT SWEEP PASSED: 104 scenarios, 30858 runs, 0 violations; 24 intercepted operations`
  - `SCOPE 83 Kernel test files; 571 poisoned names ... modes off,count,throw,reenter`
  - Each poison mode (`off`, `count`, `throw`, `reenter`): `tests: 2836, pass: 2836, fail: 0, cancelled: 0, skipped: 0, todo: 0`; `24126 outermost windows; 24179 traced calls per run`; `zoneFirings: 0`.
- `area-gate`: `advisory: True`, `result: reported`, `open_origins: 0`, `changed_paths: 101`, `touched_areas: ['packages/kernel', 'tests/conformance/architecture', 'tooling']`.

---

## 4. Probes at `NEW_C`

Checkout detached at `NEW_C` and restore to `BRANCH`:

```bash
git checkout --detach 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 && git rev-parse HEAD
# ... probes run here with ~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin first on PATH ...
git checkout claude/host-input-01 && git rev-parse HEAD && git status --short --branch
```

Output:

```text
HEAD is now at 41c7a395 HOST-INPUT-01: the schema test compares an accepted copy as { ok: true }
41c7a3955b8a02f76470aa3e6521e9dda9878bd8
...
Previous HEAD position was 41c7a395 HOST-INPUT-01: the schema test compares an accepted copy as { ok: true }
Switched to branch 'claude/host-input-01'
Your branch is up to date with 'origin/claude/host-input-01'.
fe83d42ecc65f9c3d1e5ba1cc005b61f36397527
## claude/host-input-01...origin/claude/host-input-01
```

### Verbatim `PROBES` command and decisive output

Command:

```bash
PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH" zsh -c 'for m in control driver executionId emissions owner accounts revisions rule; do echo "== $m"; node docs/development/work/HOST-INPUT-01/review-02/probe.mjs $m; echo "EXIT=$?"; done; echo "== controls (no arg)"; node docs/development/work/HOST-INPUT-01/round-03/controls.mjs; echo "EXIT=$?"'
```

Decisive lines per mode (passing test lines trimmed):

```text
== control
rule cases 54 [
  'accounts: a Proxy over a list', 'accounts: a hole over an inherited getter', 'accounts: an accessor element', 'accounts: an array-like object', 'accounts: a non-string element',
  'revisions: a Proxy over a list', 'revisions: a hole over an inherited getter', 'revisions: an accessor element', 'revisions: an array-like object', 'revisions: a non-string element'
]
ℹ tests 36 | ℹ pass 36 | ℹ fail 0 | ℹ cancelled 0 | ℹ skipped 0 | ℹ todo 0
Driver checks 0 extra dispatch claims []
EXIT=0

== driver
rule cases 54 [ ...10 accounts/revisions cases... ]
✖ entry 8 requestTakeover: every schema position refuses each forbidden shape first, in its channel
ℹ tests 36 | ℹ pass 35 | ℹ fail 1
  AssertionError [ERR_ASSERTION]: requestTakeover caller: a Proxy over an object: no clock, Driver, port or adapter call
  + '{"now":0,"deliver":1,"isSafeToReplace":1,"requestCancellation":0,"check":0,"invoke":0}'
  - '{"now":0,"deliver":1,"isSafeToReplace":0,"requestCancellation":0,"check":0,"invoke":0}'
      at packages/kernel/tests/host-input-schema.test.ts:412:14
Driver checks 1 extra dispatch claims []
EXIT=1

== executionId
rule cases 54 [ ...10 accounts/revisions cases... ]
✖ entry 7 submitOutcome: every schema position refuses each forbidden shape first, in its channel
ℹ tests 36 | ℹ pass 35 | ℹ fail 1
  AssertionError [ERR_ASSERTION]: submitOutcome caller: a Proxy over an object: no getter, setter or trap ran
  1 !== 0
      at packages/kernel/tests/host-input-schema.test.ts:411:14
Driver checks 0 extra dispatch claims []
EXIT=1

== emissions
rule cases 54 [ ...10 accounts/revisions cases... ]
✖ entry 7 submitOutcome: every schema position refuses each forbidden shape first, in its channel
ℹ tests 36 | ℹ pass 35 | ℹ fail 1
  AssertionError [ERR_ASSERTION]: submitOutcome caller: a Proxy over an object: no getter, setter or trap ran
  1 !== 0
      at packages/kernel/tests/host-input-schema.test.ts:411:14
Driver checks 0 extra dispatch claims []
EXIT=1

== owner
rule cases 54 [ ...10 accounts/revisions cases... ]
✖ entry 16 attemptEffect: every schema position refuses each forbidden shape first, in its channel
ℹ tests 36 | ℹ pass 35 | ℹ fail 1
  AssertionError [ERR_ASSERTION]: attemptEffect key: a Proxy over an object: nothing changed
  + '[{"attempted":false,"reason":"stale_dispatcher"}, ...]'
  - '[{"attempted":false,"reason":"unknown_effect"}, ...]'
      at packages/kernel/tests/host-input-schema.test.ts:413:14
Driver checks 0 extra dispatch claims [ 2 ]
EXIT=1

== accounts
rule cases 49 [
  'revisions: a Proxy over a list', 'revisions: a hole over an inherited getter', 'revisions: an accessor element', 'revisions: an array-like object', 'revisions: a non-string element'
]
✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds
ℹ tests 36 | ℹ pass 35 | ℹ fail 1
  AssertionError [ERR_ASSERTION]: copyRuleEntry
    given: { accounts: { present: 'scalar', + value: 'list', - value: 'scalar' }, ... }
      at packages/kernel/tests/host-input-schema.test.ts:517:12
Driver checks 0 extra dispatch claims []
EXIT=1

== revisions
rule cases 49 [
  'accounts: a Proxy over a list', 'accounts: a hole over an inherited getter', 'accounts: an accessor element', 'accounts: an array-like object', 'accounts: a non-string element'
]
✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds
ℹ tests 36 | ℹ pass 35 | ℹ fail 1
  AssertionError [ERR_ASSERTION]: copyRuleEntry
    given: { ..., revisions: { present: 'scalar', + value: 'list', - value: 'scalar' }, ... }
      at packages/kernel/tests/host-input-schema.test.ts:517:12
Driver checks 0 extra dispatch claims []
EXIT=1

== rule
{
  omit: false,
  answer: { accepted: true, changed: true, scope: 'tenant-a', ruleId: 'r', version: 1 },
  version: 1,
  traps: 0
}
{
  omit: true,
  answer: { accepted: false, code: 'unsupported_form', path: '' },
  version: 0,
  traps: 0
}
EXIT=0

== controls (no arg)
AssertionError [ERR_ASSERTION]: a mode
    at file:///Users/rex-shih/Documents/ArrokothI/arrokothi/docs/development/work/HOST-INPUT-01/round-03/controls.mjs:32:8
EXIT=1
```

### Documented modes of `round-03/controls.mjs` at `NEW_C`

Because `docs/development/work/HOST-INPUT-01/round-03/controls.mjs` requires a positional `MODE` argument (`control`, `actor-order`, `rule-order`, `round1-copier`), each mode was also run in its own process at `NEW_C`:

Command:

```bash
PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH" zsh -c 'for m in control actor-order rule-order round1-copier; do echo "== controls $m"; node docs/development/work/HOST-INPUT-01/round-03/controls.mjs $m; echo "EXIT=$?"; done'
```

Decisive lines per mode:

```text
== controls control
ℹ tests 26 | ℹ pass 26 | ℹ fail 0
control applied 0
EXIT=0

== controls actor-order
✖ HI3-consent-inherited
✖ HI3-withdraw-inherited
✖ C07-first-member
✖ C07-primitive-caller
✖ R2-inspect-tdz
✖ the executed set is exactly the manifest's HI3- C01- C02- C03- TK- OUT- ATTR- C07- R2- rows, each once, as committed
ℹ tests 74 | ℹ pass 68 | ℹ fail 6
actor-order applied 1
EXIT=1

== controls rule-order
✖ R01-rule-accessor-before-unknown: addPolicyRule(rule: own ruleId, contract, scope, then kind a counting getter, operation, then priority 1)
  + 'refused unknown_member @priority'
  - 'refused accessor_member @kind'
✖ R01-rule-unknown-before-accessor: addPolicyRule(rule: own priority 1 first, then ruleId, contract, scope, kind a counting getter, operation)
  { rule: { ownKeys: 1, - priority: 1 } }
ℹ tests 26 | ℹ pass 24 | ℹ fail 2
rule-order applied 2
EXIT=1

== controls round1-copier
✖ R01-rule-eight-fields: ...
✖ R01-rule-absent-over-prototype: ...
✖ R01-rule-inherited-before-content: ...
✖ R01-caller-lists: ...
✖ R01-approver-lists: ...
✖ R02-rule-depth-0: ...
✖ R02-rule-depth-1: ...
✖ R02-rule-depth-32: ...
ℹ tests 26 | ℹ pass 18 | ℹ fail 8
round1-copier applied 2
EXIT=1
```

### Mode-by-mode comparison with `review-02.md` at H2

| Probe / mode | Failing test(s) at `NEW_C` | Recorded in `review-02.md` at H2 |
|---|---|---|
| `probe.mjs control` | None (`36/36` pass, exit 0) | None (`36/36` pass) |
| `probe.mjs driver` | `1/36` fails: `entry 8 requestTakeover: every schema position refuses each forbidden shape first, in its channel` (`isSafeToReplace` 1 vs 0; `Driver checks 1`, exit 1) | `0/36` failed (`36/36` passed while independent counter rose `0 -> 54`) |
| `probe.mjs executionId` | `1/36` fails: `entry 7 submitOutcome: every schema position refuses each forbidden shape first, in its channel` (`hostCalls` 1 vs 0, exit 1) | Failed entry 7 (`submitOutcome`) |
| `probe.mjs emissions` | `1/36` fails: `entry 7 submitOutcome: every schema position refuses each forbidden shape first, in its channel` (`hostCalls` 1 vs 0, exit 1) | `0/36` failed (`36/36` passed) |
| `probe.mjs owner` | `1/36` fails: `entry 16 attemptEffect: every schema position refuses each forbidden shape first, in its channel` (`stale_dispatcher` vs `unknown_effect`; `extra dispatch claims [ 2 ]`, exit 1) | `0/36` failed (`36/36` passed while 14 refusals advanced epoch `1 -> 15`) |
| `probe.mjs accounts` | `1/36` fails: `copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds` (`copyRuleEntry`, `accounts.value` `'list'` vs `'scalar'`; rule cases `49`, exit 1) | `0/36` failed (`36/36` passed; rule cases dropped `54 -> 49`) |
| `probe.mjs revisions` | `1/36` fails: `copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds` (`copyRuleEntry`, `revisions.value` `'list'` vs `'scalar'`; rule cases `49`, exit 1) | `0/36` failed (`36/36` passed; rule cases dropped `54 -> 49`) |
| `probe.mjs rule` | Non-test script (exit 0): `omit: false` installs at `version: 1`, `traps: 0`; `omit: true` returns `unsupported_form` at `""`, `version: 0`, `traps: 0` | Same outputs (`omit: false` -> `version: 1`, `traps: 0`; `omit: true` -> `unsupported_form` at `""`, `version: 0`, `traps: 0`) |
| `controls.mjs` (no arg) | Exits 1 (`AssertionError [ERR_ASSERTION]: a mode`) | Not present at H2 |
| `controls.mjs control` | None (`26/26` pass in `host-input-reads.test.ts`, exit 0) | Not present at H2 |
| `controls.mjs actor-order` | `6/74` fail in `host-input-cases.test.ts`: `HI3-consent-inherited`, `HI3-withdraw-inherited`, `C07-first-member`, `C07-primitive-caller`, `R2-inspect-tdz`, and the executed-set guard (exit 1) | Not present at H2 |
| `controls.mjs rule-order` | `2/26` fail in `host-input-reads.test.ts`: `R01-rule-accessor-before-unknown`, `R01-rule-unknown-before-accessor` (exit 1) | Not present at H2 |
| `controls.mjs round1-copier` | `8/26` fail in `host-input-reads.test.ts`: `R01-rule-eight-fields`, `R01-rule-absent-over-prototype`, `R01-rule-inherited-before-content`, `R01-caller-lists`, `R01-approver-lists`, `R02-rule-depth-0`, `R02-rule-depth-1`, `R02-rule-depth-32` (exit 1) | Not present at H2 (review 02 noted replacing the copier with C's failed `8/26` read tests) |

---

## 5. Findings `HI-R02-01..05` in `implementation-03.md`

Commands used to check existence at `NEW_C` and `SPEC` membership:

```bash
git show 41c7a3955b8a02f76470aa3e6521e9dda9878bd8:docs/development/work/HOST-INPUT-01/verification.json
git show 41c7a3955b8a02f76470aa3e6521e9dda9878bd8:tsconfig.json
git show 41c7a3955b8a02f76470aa3e6521e9dda9878bd8:tests/fixtures/packet-tools/mutations.json
git show 41c7a3955b8a02f76470aa3e6521e9dda9878bd8:packages/kernel/tests/host-input-schema.test.ts
git show 41c7a3955b8a02f76470aa3e6521e9dda9878bd8:packages/kernel/tests/host-input-cases.json
```

`SPEC` check membership of relevant files at `NEW_C`:

- `packages/kernel/tests/host-input-schema.test.ts`: exists at `NEW_C`; run by `SPEC` checks `repository-tests`, `host-input-tests`, `kernel-sweeps`, `registered-mutants`, and `typecheck` (`tsconfig.json` includes `packages/**/*.ts`).
- `packages/kernel/tests/host-input-cases.test.ts` (reads `host-input-cases.json`): exists at `NEW_C`; run by `SPEC` checks `repository-tests`, `host-input-tests`, `kernel-sweeps`, and `typecheck`.
- `tests/fixtures/packet-tools/mutations.json`: exists at `NEW_C`; run by `SPEC` check `registered-mutants`.
- `docs/development/work/HOST-INPUT-01/review-02/probe.mjs`: exists at `NEW_C`; **not** run by `SPEC`.
- `docs/development/work/HOST-INPUT-01/review-02/poison.mjs`: exists at `NEW_C`; **not** run by `SPEC`.

| Finding | Closing test(s) named in `implementation-03.md` | Exists at `NEW_C` & in a file `SPEC` runs? | Control(s) named in `implementation-03.md` | Exists at `NEW_C` & in a file `SPEC` runs? |
|---|---|---|---|---|
| `HI-R02-01` | 1. Entry 18's generated cases (`entry 18 addPolicyRule: every schema position refuses each forbidden shape first, in its channel`, generating `"rule.<member>: missing, over a Proxy prototype"` for all 8 members).<br>2. Entry 18's twin (`entry 18 addPolicyRule: the plain input and its positional twins are not copy refusals`, generating `"rule: every member own, over a Proxy prototype"` with `same: true`).<br>3. `C07-diagnostic-proxy`. | 1. Yes — `packages/kernel/tests/host-input-schema.test.ts` (`repository-tests`, `host-input-tests`).<br>2. Yes — `packages/kernel/tests/host-input-schema.test.ts` (`repository-tests`, `host-input-tests`).<br>3. Yes — `packages/kernel/tests/host-input-cases.json` / `host-input-cases.test.ts` (`repository-tests`, `host-input-tests`). | 1. `HI-SH-06` (`HI-SH-06 rule Proxy prototype read as absent`).<br>2. `HI-SE-09` (`HI-SE-09 all-own rule refused`).<br>3. Review 02's `rule` pair (`review-02/probe.mjs rule`). | 1. Yes — `tests/fixtures/packet-tools/mutations.json` (`host-input.claim-controls`, run by `registered-mutants`, killed in CI).<br>2. Yes — `tests/fixtures/packet-tools/mutations.json` (`host-input.claim-controls`, run by `registered-mutants`, killed in CI).<br>3. File `docs/development/work/HOST-INPUT-01/review-02/probe.mjs` exists at `NEW_C`, **not** in a file `SPEC` runs. |
| `HI-R02-02` | 1. `entry 8 requestTakeover: every schema position refuses each forbidden shape first, in its channel`.<br>2. `entry 7 submitOutcome: every schema position refuses each forbidden shape first, in its channel`.<br>3. `entry 13 cancelExecution: every schema position refuses each forbidden shape first, in its channel`. | All 3 exist at `NEW_C` in `packages/kernel/tests/host-input-schema.test.ts` (`repository-tests`, `host-input-tests`). | 1. `HI-SE-01` (`HI-SE-01 Driver safety check`).<br>2. `HI-SE-03` (`HI-SE-03 envelope executionId`).<br>3. `HI-SE-04` (`HI-SE-04 envelope emissions`).<br>4. `HI-SE-02` (`HI-SE-02 Driver cancellation request`).<br>5. Compile-time `satisfies Required<...>` / `satisfies Record<keyof OutcomeEnvelope, true>` checks ("Dropping `requestCancellation` from the fake or `emissions` from the list fails the typecheck"). | 1–4. All 4 exist at `NEW_C` in `tests/fixtures/packet-tools/mutations.json` (`host-input.claim-controls`, run by `registered-mutants`, all killed in CI).<br>5. `satisfies` annotations exist at `host-input-schema.test.ts:108–111,331`, included by `tsconfig.json` (`packages/**/*.ts`, run by `typecheck`); the hypothetical dropping edits themselves are not registered mutants. |
| `HI-R02-03` | `copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds`. | Yes — `packages/kernel/tests/host-input-schema.test.ts:504` (`repository-tests`, `host-input-tests`). | 1. `HI-SE-06` (`HI-SE-06 accounts kind`).<br>2. `HI-SE-07` (`HI-SE-07 revisions kind`).<br>3. `HI-DR-01` (`HI-DR-01 schema omits a nested member`).<br>4. `HI-DR-02` (`HI-DR-02 copier copies an undeclared nested member`).<br>5. `HI-DR-03` (`HI-DR-03 schema declares an uncopied nested member`). | All 5 exist at `NEW_C` in `tests/fixtures/packet-tools/mutations.json` (`host-input.claim-controls`, run by `registered-mutants`, all killed in CI). |
| `HI-R02-04` | Review 02's poison observation (`docs/development/work/HOST-INPUT-01/review-02/poison.mjs`, rerun at the round-3 schema test). | File `docs/development/work/HOST-INPUT-01/review-02/poison.mjs` exists at `NEW_C`, **not** in a file `SPEC` runs. | "The 54 takeover copies inside show the observation is live" (same `poison.mjs` observation). | Not registered in `mutations.json`; `poison.mjs` is **not** in a file `SPEC` runs. |
| `HI-R02-05` | 1. `entry 16 attemptEffect: every schema position refuses each forbidden shape first, in its channel` (owner probe in `views()` at line 133).<br>2. Final dispatch-epoch claim (`assert.equal(w.facade.claimDispatch().epoch, w.ownerEpoch + 1, ...)` at line 418 of every entry's refusal test). | Both exist at `NEW_C` in `packages/kernel/tests/host-input-schema.test.ts` (`repository-tests`, `host-input-tests`). | 1. `HI-SE-05` (`HI-SE-05 dispatch claim`).<br>2. `HI-SE-08` (`HI-SE-08 recorded change`). | Both exist at `NEW_C` in `tests/fixtures/packet-tools/mutations.json` (`host-input.claim-controls`, run by `registered-mutants`, both killed in CI). |

---

## 6. Extra items

### (a) Claim table `CT-01..CT-19` (`design-03.md`)

Verification script against `NEW_C` (`mutations.json`, `verification.json`, test files) and CI `verify.json`:

```bash
python3 - <<'EOF'
import json, subprocess

NEW_C = "41c7a3955b8a02f76470aa3e6521e9dda9878bd8"
mut_data = json.loads(subprocess.check_output(["git", "show", f"{NEW_C}:tests/fixtures/packet-tools/mutations.json"]).decode())
with open("<scratch>/ci-49360038563/packet-verify-41c7a3955b8a02f76470aa3e6521e9dda9878bd8/verify.json") as f:
    ver_data = json.load(f)

reg_check = next(c for c in ver_data["checks"] if c["id"] == "registered-mutants")["result"]
ver_cases = {cs["case"]: cs for cs in reg_check["cases"]}

for case_id in ["host-input.wrong-channel", "host-input.claim-controls", "oracle.exitReached"]:
    cs = next(c for c in mut_data["cases"] if c["id"] == case_id)
    vm_by_id = {vm["mutation"]: vm for vm in ver_cases[case_id]["mutations"]}
    print(f"=== {case_id} ({len(cs['mutants'])} registered, {len(vm_by_id)} in verify.json) ===")
    for m in cs["mutants"]:
        vm = vm_by_id.get(m["id"])
        exp = sorted(f"{t['file']} > {' > '.join(t['path'])}" for t in m.get("expected_targets", []))
        got = sorted(k["target"] for k in (vm.get("killed_by") or [])) if vm and isinstance(vm.get("killed_by"), list) else vm.get("killed_by")
        match = (exp == got) if isinstance(got, list) else None
        print(f"  {m['name']:52s} id={m['id'][:19]}.. status={vm['status']} invalid={vm['invalid']} kills={len(got) if isinstance(got, list) else got}/{len(exp)} exact_match={match}")
EOF
```

Output (exit 0):

```text
=== host-input.wrong-channel (17 registered, 17 in verify.json) ===
  HI-WC-01 createExecution                             id=mutation-b47d05ed20.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-02 submitInput                                 id=mutation-ea2417c237.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-03 dispatch                                    id=mutation-82bb33bd81.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-04 redeliver                                   id=mutation-62ad7f6199.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-05 inspect                                     id=mutation-d94272983a.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-06 visibleExecutions                           id=mutation-fa6c1a4b12.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-07 submitOutcome                               id=mutation-87aa1e5a8d.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-08 requestTakeover                             id=mutation-bd961732d2.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-09 recoverExecution                            id=mutation-e24d316415.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-10 reportProtocolFailure                       id=mutation-552d808527.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-12 fireTimer                                   id=mutation-d648c76b6b.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-13 cancelExecution                             id=mutation-5ba189bf1f.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-14 inspectEffects                              id=mutation-c459d82e21.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-16 attemptEffect                               id=mutation-53734e72fa.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-18 addPolicyRule                               id=mutation-87a3228ca5.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-21 decideConsent                               id=mutation-f87a1509c7.. status=killed invalid=False kills=1/1 exact_match=True
  HI-WC-22 withdrawEffect                              id=mutation-f2773a27a2.. status=killed invalid=False kills=1/1 exact_match=True
=== host-input.claim-controls (19 registered, 19 in verify.json) ===
  HI-SE-01 Driver safety check                         id=mutation-7e8af940fb.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SE-02 Driver cancellation request                 id=mutation-a279138716.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SE-03 envelope executionId                        id=mutation-37606cffdb.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SE-04 envelope emissions                          id=mutation-8c4a03cadf.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SE-05 dispatch claim                              id=mutation-e50dd6bd54.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SE-06 accounts kind                               id=mutation-ea7df532e9.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SE-07 revisions kind                              id=mutation-c5eb2414cb.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SE-08 recorded change                             id=mutation-4160c5ced5.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SE-09 all-own rule refused                        id=mutation-e93ac1e40e.. status=killed invalid=False kills=1/1 exact_match=True
  HI-SH-01 Proxy holder read as absent                 id=mutation-838694c786.. status=killed invalid=False kills=16/16 exact_match=True
  HI-SH-02 accessor read as data                       id=mutation-aacd7196db.. status=killed invalid=False kills=16/16 exact_match=True
  HI-SH-03 inherited member read                       id=mutation-fce1959c0b.. status=killed invalid=False kills=17/17 exact_match=True
  HI-SH-04 Proxy prototype read as absent              id=mutation-aeb122bf1e.. status=killed invalid=False kills=16/16 exact_match=True
  HI-SH-05 list hole skipped                           id=mutation-e9a374b330.. status=killed invalid=False kills=14/14 exact_match=True
  HI-SH-07 scalar Proxy refused                        id=mutation-86e2ef4217.. status=killed invalid=False kills=10/10 exact_match=True
  HI-SH-06 rule Proxy prototype read as absent         id=mutation-5b1bd82d27.. status=killed invalid=False kills=1/1 exact_match=True
  HI-DR-01 schema omits a nested member                id=mutation-8e4d18bbd2.. status=killed invalid=False kills=2/2 exact_match=True
  HI-DR-02 copier copies an undeclared nested member   id=mutation-4f8b83af0e.. status=killed invalid=False kills=1/1 exact_match=True
  HI-DR-03 schema declares an uncopied nested member   id=mutation-289f7a9fcb.. status=killed invalid=False kills=2/2 exact_match=True
=== oracle.exitReached (1 registered, 1 in verify.json) ===
  oracle.disable-exitReached                           id=mutation-2547dab8cf.. status=killed invalid=False killed_by='an exit no scenario takes'
```

Also checked for CT-18 (`base01/run.mjs`):

```bash
git ls-tree -r --name-only 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 | grep base01 || echo "NO_FILES_AT_NEW_C"
git log --all --full-history --oneline -- '*base01*' || echo "NO_HISTORY"
```

Output: neither `base01/run.mjs` nor any path containing `base01` exists at `NEW_C`, at base `B` (`a710f9c7`), or in Git history.

Row-by-row summary (`CT-01` through `CT-19`):

| Row | Named test(s) in `design-03.md` | Exists at `NEW_C`? | In a file `SPEC` runs? | Named control(s) in `design-03.md` | Registered in `mutations.json`? | Killed in CI artifact? |
|---|---|---|---|---|---|---|
| `CT-01` | `host-input-guard.test.ts` (R1, R2, R2b); `host-input-entries.test.ts` | Yes (both files; fixtures `MF-1a`..`MF-9`, `MF-9a` in `host-input-fixtures.ts`) | Yes (`repository-tests`, `host-input-tests`) | Must-fail fixtures `MF-1a` to `MF-9` (in `host-input-guard.test.ts`) | No (executed as unit tests inside `host-input-guard.test.ts`, not in `mutations.json`) | N/A (not in `mutations.json`; `host-input-guard.test.ts` passed in `host-input-tests` and `repository-tests`) |
| `CT-02` | `host-input-guard.test.ts` (R3, R3b, R4, R5) and brand-deletion twins in `packages/kernel/tests/types/host-input-copies.ts` | Yes (both files; `HI-5 brand` and `HI-5 brand-removal mutant` tests) | Yes (`host-input-guard.test.ts` in `repository-tests`, `host-input-tests`; `types/host-input-copies.ts` compiled by `host-input-guard.test.ts` and `typecheck`) | Must-fail fixtures; brand-removal mutant inside `host-input-guard.test.ts` | No (executed inside `host-input-guard.test.ts`, not in `mutations.json`) | N/A (not in `mutations.json`; `host-input-guard.test.ts` passed in CI) |
| `CT-03` | `host-input-schema.test.ts`: `"every schema position refuses each forbidden shape first, in its channel"` across all 17 shape-bearing entries | Yes (17 generated tests) | Yes (`repository-tests`, `host-input-tests`) | `HI-SH-01` to `HI-SH-05` | Yes (`host-input.claim-controls`, 5 mutants) | Yes — all 5 `killed` (`invalid=False`; exact target match: 16, 16, 17, 16, 14 tests) |
| `CT-04` | `host-input-schema.test.ts` twins (compared with plain input answer on fresh state); `C01-caller-proxy-prototype-all-own`, `C01-dense-proxy-prototype-list` | Yes (17 twin tests in `host-input-schema.test.ts`; both `C01-*` rows in `host-input-cases.json` / `host-input-cases.test.ts`) | Yes (`repository-tests`, `host-input-tests`) | `HI-SE-09`; `HI-SH-07` | Yes (`host-input.claim-controls`, 2 mutants) | Yes — both `killed` (`invalid=False`; exact match: `HI-SE-09` 1/1, `HI-SH-07` 10/10) |
| `CT-05` | `host-input-schema.test.ts` scalar/bytes Proxy twins; `C07-diagnostic-proxy`, `C02-payload-proxy`, `C02-authority-proxy` | Yes (twins in `host-input-schema.test.ts`; all 3 rows in `host-input-cases.json` / `host-input-cases.test.ts`) | Yes (`repository-tests`, `host-input-tests`) | `HI-SH-07` | Yes (`host-input.claim-controls`, 1 mutant) | Yes — `killed` (`invalid=False`; exact match: 10/10 twin tests) |
| `CT-06` | Entry 18's generated cases (`"rule.consent: missing, over a Proxy prototype"` and the other 7 members) and twin (`"rule: every member own, over a Proxy prototype"`) | Yes (both entry 18 tests in `host-input-schema.test.ts`, generating all 8 member cases and the all-own twin with `same: true`) | Yes (`repository-tests`, `host-input-tests`) | `HI-SH-06` and `HI-SE-09` | Yes (`host-input.claim-controls`, 2 mutants) | Yes — both `killed` (`invalid=False`; exact match: 1/1 each) |
| `CT-07` | `host-input-schema.test.ts` generated refusal cases (comparing whole answer and copier's own refusal) | Yes (17 entry refusal tests) | Yes (`repository-tests`, `host-input-tests`) | `design-03.md` writes `HI-WC-01 to HI-WC-17` (`host-input.wrong-channel`) | Yes — `host-input.wrong-channel` has 17 registered mutants numbered by entry number: `HI-WC-01..10`, `HI-WC-12..14`, `HI-WC-16`, `HI-WC-18`, `HI-WC-21`, `HI-WC-22` (no mutants named `HI-WC-11`, `HI-WC-15`, `HI-WC-17`) | Yes — all 17 `killed` (`invalid=False`; exact match: 1/1 each) |
| `CT-08` | `host-input-schema.test.ts` (`hostCalls`; entry 7 `observableEnvelope()` using `ENVELOPE_MEMBERS satisfies Record<keyof OutcomeEnvelope, true>`) | Yes (`host-input-schema.test.ts:54,322–338,411`) | Yes (`repository-tests`, `host-input-tests`, `typecheck`) | `HI-SE-03`, `HI-SE-04` | Yes (`host-input.claim-controls`, 2 mutants) | Yes — both `killed` (`invalid=False`; exact match: 1/1 each, entry 7) |
| `CT-09` | `host-input-schema.test.ts` per-method counters and `Required<...>` checks on Driver, clock, contract port and adapter fakes | Yes (`host-input-schema.test.ts:101–111,412`) | Yes (`repository-tests`, `host-input-tests`, `typecheck`) | `HI-SE-01`, `HI-SE-02` | Yes (`host-input.claim-controls`, 2 mutants) | Yes — both `killed` (`invalid=False`; exact match: 1/1 each, entries 8 and 13) |
| `CT-10` | `host-input-schema.test.ts` view comparison, owner probe in `views()`, and final `claimDispatch().epoch` assertion | Yes (`host-input-schema.test.ts:129–143,413,418`) | Yes (`repository-tests`, `host-input-tests`) | `HI-SE-05`, `HI-SE-08` | Yes (`host-input.claim-controls`, 2 mutants) | Yes — both `killed` (`invalid=False`; exact match: 1/1 each, entries 16 and 1) |
| `CT-11` | `host-input-schema.test.ts` (`SHAPED`, `casesOf`); `host-input-entries.test.ts` | Yes (both files) | Yes (`repository-tests`, `host-input-tests`) | `HI-DR-03` | Yes (`host-input.claim-controls`, 1 mutant) | Yes — `killed` (`invalid=False`; exact match: 2/2, member-tree test and entry 9 refusal test) |
| `CT-12` | The two `copy schemas:` tests in `host-input-schema.test.ts` (lines 461 and 504) | Yes (both tests exist) | Yes (`repository-tests`, `host-input-tests`) | `HI-SE-06`, `HI-SE-07`, `HI-DR-01`, `HI-DR-02`, `HI-DR-03` | Yes (`host-input.claim-controls`, 5 mutants) | Yes — all 5 `killed` (`invalid=False`; exact match: 1/1, 1/1, 2/2, 1/1, 2/2) |
| `CT-13` | `C07-first-member`, `C07-first-argument` (`host-input-cases.test.ts`); `R01-rule-accessor-before-unknown`, `R01-rule-unknown-before-accessor` (`host-input-reads.test.ts`) | Yes (all 4 rows exist in `host-input-cases.json` and `host-input-reads.json`) | Yes (`repository-tests`, `host-input-tests`) | Probe `actor-order` and `rule-order` (`round-03/controls.mjs`) | No (probe script only, not in `mutations.json`) | N/A (not in `mutations.json`; ran locally in §4: `actor-order` 6/74 fail, `rule-order` 2/26 fail) |
| `CT-14` | `host-input-reads.test.ts`, rows `R01-*` (8 rows) and `R02-*` (17 rows, depths 0, 1, 32 plus chain rows) | Yes (25 rows in `host-input-reads.json` + 1 executed-set test = 26 tests) | Yes (`repository-tests`, `host-input-tests`) | Probe `round1-copier` (`round-03/controls.mjs`) | No (probe script only, not in `mutations.json`) | N/A (not in `mutations.json`; ran locally in §4: `round1-copier` 8/26 fail) |
| `CT-15` | `docs/development/work/HOST-INPUT-01/review-02/poison.mjs`; poison sweep's window count for `host-input-reads.test.ts` | `poison.mjs` exists at `NEW_C`; `run-poison-sweep.ts` exists at `NEW_C` | `poison.mjs`: **No** (not run by `SPEC`). Poison sweep (`run-poison-sweep.ts`): Yes (`kernel-sweeps`) | Takeover arm's 54 inside windows in `poison.mjs` | No (not in `mutations.json`) | N/A (not in `mutations.json`) |
| `CT-16` | `R2-inspect-tdz`, `R2-rule-tdz` (`host-input-cases.test.ts`); R2 in `host-input-guard.test.ts` | Yes (both rows in `host-input-cases.json`; R2 in `zone-analysis.ts` / `host-input-guard.test.ts`) | Yes (`repository-tests`, `host-input-tests`) | R2's must-fail fixtures (`MF-2`, `MF-9` in `host-input-fixtures.ts` / `host-input-guard.test.ts`) | No (executed inside `host-input-guard.test.ts`, not in `mutations.json`) | N/A (not in `mutations.json`; `host-input-guard.test.ts` passed in CI) |
| `CT-17` | Fault sweep exit inventory (67/67) and `copyRefused` classification (`packages/kernel/tests/sweep/fault-scenarios.ts`, `fault-oracle.ts`, `fault-oracle.test.ts`, `fault-child.ts`) | Yes (all 4 `copyRefused` scenarios, `CHECKS.exitReached`, 67/67 exits, and `copyRefused` oracle tests in `fault-oracle.test.ts:684–716`) | Yes (`fault-oracle.test.ts` in `repository-tests` and `k22b-admission-tests`; full sweep in `kernel-sweeps`) | "Removing a scenario fails `CHECKS.exitReached`" | Case `oracle.exitReached` (`oracle.disable-exitReached`) is registered in `mutations.json` (disables `CHECKS.exitReached` directly via `exitReached: () => true` against `fault-oracle.test.ts`'s `an exit no scenario takes`, rather than removing a `copyRefused` scenario) | Yes — `oracle.exitReached` (`oracle.disable-exitReached`) is `killed` (`invalid=False`, killed by `an exit no scenario takes`) |
| `CT-18` | `docs/development/work/HOST-INPUT-01/host-input-map.test.ts`; `base01/run.mjs` at B | `host-input-map.test.ts`: Yes (5 tests). `base01/run.mjs`: **No** (does not exist at `NEW_C`, at B, or in Git history) | `host-input-map.test.ts`: Yes (`host-input-map`). `base01/run.mjs`: **No** | "The map test fails a misspelt row and an unmapped changed path" | No (not in `mutations.json`) | N/A (not in `mutations.json`) |
| `CT-19` | Not observed (stated limits L-09, L-11, L-59, L-60, L-61 in `017`) | N/A (not observed) | N/A | `—` | No | N/A |

---

### (b) Deviation 2 of `implementation-03.md`: accepted-copy assertion and every other test at `NEW_C` comparing an accepted copy's contents

#### Old vs. new assertion in `packages/kernel/tests/host-input-schema.test.ts`

Command:

```bash
git diff 66a27783..41c7a3955b8a02f76470aa3e6521e9dda9878bd8 -- packages/kernel/tests/host-input-schema.test.ts
```

Output (exit 0):

```diff
diff --git a/packages/kernel/tests/host-input-schema.test.ts b/packages/kernel/tests/host-input-schema.test.ts
index 840e0d1b..3d7da40c 100644
--- a/packages/kernel/tests/host-input-schema.test.ts
+++ b/packages/kernel/tests/host-input-schema.test.ts
@@ -400,7 +400,10 @@ for (const row of SHAPED) {
       hostCalls = 0;
       // The copier's own refusal: its path and shape (the timer and attempt answers carry neither).
       if (!("code" in item.expected) || item.expected.copy) {
-        const own = copierOf(row)(...copied);
+        // An accepted copy is compared as `{ ok: true }`: it holds markers and byte copies, which are not plain
+        // data, and the registry credits only an assertion over plain operands.
+        const result = copierOf(row)(...copied) as { readonly ok: boolean };
+        const own = result.ok ? { ok: true } : result;
         if ("shape" in item.expected) assert.deepEqual(own, { ok: false, path: item.expected.path, shape: item.expected.shape, reason: reasonOf(item.expected.path, item.expected.shape) }, label);
         else assert.deepEqual(own, { ok: false, code: item.expected.code, path: item.expected.path }, label);
       }
```

- **Old (`66a27783`):** passed the raw return value `const own = copierOf(row)(...copied)` directly into `assert.deepEqual(own, { ok: false, ... }, label)`.
- **New (`41c7a395`, `NEW_C`):** narrows an accepted copy (`result.ok === true`) to `{ ok: true }` before passing `own` to `assert.deepEqual(own, { ok: false, ... }, label)`, keeping the refusal object unchanged when `result.ok === false`.

#### Every other test at `NEW_C` that calls a host-input copier or compares an accepted copy's contents

Commands:

```bash
git show 41c7a3955b8a02f76470aa3e6521e9dda9878bd8:packages/kernel/src/index.ts | grep -i host-input || echo "NOT_EXPORTED_FROM_INDEX"
git grep -n -E 'host-input\.ts|copy(Caller|Target|Create|Input|Dispatch|Takeover|Failure|Recovery|Timer|Attempt|Withdraw|Consent|RuleKey|PolicyScope|Rule)Entry|parseCopiedBytes' 41c7a3955b8a02f76470aa3e6521e9dda9878bd8 -- packages tests examples scripts 'docs/development/work/HOST-INPUT-01/*.test.ts' 'docs/development/work/HOST-INPUT-01/*/*.mjs' ':!tests/fixtures/packet-tools/*' | grep -v ':packages/kernel/src/'
```

`packages/kernel/src/index.ts` does not re-export `host-input.ts`. Across all test files at `NEW_C`, every test that invokes a host-input copier (`copy*Entry`) and what it compares on an accepted copy is listed below:

1. **`packages/kernel/tests/host-input-schema.test.ts:504–519`** — test `"copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds"`:
   - Calls every copier in `COPY_SCHEMAS` on the full plain input (`copy`), checks `assert.equal(copy.ok, true, copier)` for non-all-scalar copiers (line 516), checks `assert.ok(Object.isFrozen(value), "a copied record is frozen")` on every copied record inside `treeOfCopy` (line 500), and asserts `assert.deepEqual(treeOfCopy(copy, shape), shape, copier)` (lines 511 and 517). This compares the accepted copy's own-key member tree, record frozenness, and each leaf's kind (`"scalar"`, `"list"`, `"bytes"`, `"record"`), not leaf data values.
2. **`packages/kernel/tests/host-input-cases.test.ts` via `packages/kernel/tests/host-input-runs.ts:341–349`** — row `C02-bytes-owned`:
   - Calls `copyInputEntry(author, { destination: "E", requestKey: "x", kind: "application.note", payload: host })`, asserts `copied.ok`, overwrites `host` with `{"a":2}`, calls `parseCopiedBytes(copied.given.payload)`, asserts `parsed.ok`, and compares `` `parsed=${parsed.value.canonical}; host-changed=...` `` against the committed observation in `host-input-cases.json` (`parsed={"a":1}; host-changed=yes`). This compares the parsed canonical content of `copied.given.payload`.
3. *(Calls a copier on an accepted input without comparing contents)* **`packages/kernel/tests/host-input-schema.test.ts:421–456`** — the 17 twin tests `"entry <N> <name>: the plain input and its positional twins are not copy refusals"` (lines 448–449): calls `copierOf(row)(...copied)` and asserts only `assert.equal(own.ok, true, ...)` (does not compare copy contents).
4. *(Calls a copier on an accepted input without comparing contents)* **`packages/kernel/tests/state-plans.test.ts:125–129`**: calls `copyCallerEntry(author)`, asserts `copied.ok`, and passes `copied.actor` as a setup fixture (`copiedAuthor`) to `KernelState` methods (does not compare copy contents).

No other test at `NEW_C` invokes any `copy*Entry` copier (`host-input-entries.test.ts:46` checks only `typeof hostInput[row.copier] === "function"`, and `packages/kernel/tests/types/host-input-copies.ts` is compile-time only).

---

### (c) `packages/kernel/src` diff `PREV_C..NEW_C`

Commands:

```bash
git diff --name-status 49617b6ac59df1e27068969a49dbf1feb5d4c309..41c7a3955b8a02f76470aa3e6521e9dda9878bd8 -- packages/kernel/src
git diff 49617b6ac59df1e27068969a49dbf1feb5d4c309..41c7a3955b8a02f76470aa3e6521e9dda9878bd8 -- packages/kernel/src
```

Output (exit 0):

```diff
M	packages/kernel/src/host-input.ts
diff --git a/packages/kernel/src/host-input.ts b/packages/kernel/src/host-input.ts
index 011eb864..647210fd 100644
--- a/packages/kernel/src/host-input.ts
+++ b/packages/kernel/src/host-input.ts
@@ -769,9 +769,11 @@ const ruleList = (state: Reading, holder: object, captured: OwnCapture, name: st
 /**
  * The facade's one snapshot of a policy rule: today's form check and own-key walk, which keeps the one
  * descriptor it queries per own key, then each declared member in declaration order, with presence kept: an
- * own member from that capture, an absent one by walking the prototypes (design 02 §1). An inherited declared member is
- * `unsupported_form` at the member, and a Proxy prototype `unsupported_form` at `""`. Lists are captured as
- * element copies or as "not a list"; `readPolicyRule` then answers every content code at its existing point.
+ * own member from that capture, an absent one by walking the prototypes (design 02 §1). An inherited declared
+ * member is `unsupported_form` at the member. A Proxy prototype is `unsupported_form` at `""` only when the
+ * walk for a declared member the rule does not own, optional ones included, reaches it; a rule owning all
+ * eight members is read whatever its prototype. Lists are captured as element copies or as "not a list";
+ * `readPolicyRule` then answers every content code at its existing point.
  * A throw while snapshotting is `unsupported_form` at `""`, as the reader's contained failure was.
  */
 export const copyRuleEntry = (rule: unknown): RuleCopyRefusal | { readonly ok: true; readonly given: CopiedPolicyRule } => {
@@ -876,10 +878,11 @@ const keyMembers = (): RecordMemberSchema[] => [field("executionId", "scalar"),

 /**
  * Each copier's parameters and what it reads at every position, nested ones included (design 02 §3). The
- * copiers above are written out by hand; `host-input-schema.test.ts` binds this table to them both ways: the
- * copy of a full plain input has exactly this member tree, and every declared position is refused at its
- * path. A member added to a copier fails the first check until it is declared here, and the test then
- * generates its cases.
+ * copiers above are written out by hand; `host-input-schema.test.ts` binds this table to them for the full
+ * plain input: the copy has exactly this member tree, at every depth, with each leaf's kind (scalar, list,
+ * byte root or nested record), and every declared position is refused at its path. A member added to a
+ * copier fails the first check until it is declared here, and the test then generates its cases. The
+ * binding does not compare optional against required actor lists, a record's gate or member order.
  */
 export const COPY_SCHEMAS: Readonly<Record<string, readonly ParameterSchema[]>> = PrimordialObjectFreeze({
   copyCallerEntry: freezeList([actorParameter("caller")]),
```

Only `packages/kernel/src/host-input.ts` changed under `packages/kernel/src`, and every modified line is inside two JSDoc (`/** ... */`) comment blocks (`copyRuleEntry` and `COPY_SCHEMAS`). No non-comment code changed.
