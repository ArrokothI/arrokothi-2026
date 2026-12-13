# K2.2b — independent review B-02 (bounded delta)

**CHANGES REQUIRED** for corrected candidate H
`9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2`.

All eight review B-01 findings are closed in production code, and each B-01 variant now fails
a maintained test. One plausible partial fix of K22B-R01-01 still survives the whole
maintained corpus. It reads attribution and binds the basis after the withdrawal decisions.
The corrected order in C2 is right; nothing maintained would catch its regression on the
withdrawal path. The manifest also still says B, K, C, I and A are the only reentry points,
which R01-01 disproved. One P2 finding. This is the second CHANGES REQUIRED, in a subsystem
this packet already corrected, so 006's stop-and-redesign rule fires. The root-cause note
below gives the owner four options; the cheapest real fix is a test-and-manifest round.

## Candidate and authority

Claude Code desktop, Claude Opus 5.5 (`claude-opus-5-5`), reviewer of record for review B-02,
2026-12-12. Owner choice B-02 decision 5 assigned this fresh session. I have not designed,
implemented, planned or earlier reviewed K2.2b. I used the existing checkout with a shell, Git
history and `gh`, with no delegation, no extra clone and no read of `~/.claude/projects`.
Node v26.10.0 from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, Darwin arm64.

| Item | Reviewed identity |
|---|---|
| B, main after PR #82 | `b251dfeac82863c7dba640b1aa0d8fa955755630` |
| Reviewed C, review B-01 | `f807d5577f1ffdfdff7c614aaff4b6e002aaf089` |
| Reviewed H, review B-01 | `149ed7ef449cc99f671012fb27ab791c70763690` |
| Review B-01 record | `d3142a0c85b746a2bc28512ef1d3b7af1f8b7ae9` |
| [Owner choice B-02](owner-choice-b-02.md) | `0cfc3606c901b2a85aaa30c36f1e89bab614c922` |
| Case manifest, before the revised runners | `d496ca60` |
| New payload C2 | `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd` |
| New H2, `origin/claude/k2.2b` | `9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2` |
| Packet verify | [run 49015516762](https://github.com/ArrokothI/arrokothi/actions/runs/49015516762) |
| Facts supplement F, `origin/antigravity/k2.2b-review-02-facts` | `29490c22eb9d4f3cc6fa175062bb524b55ef83f4` |

Remit: owner choice B-02 decision 4, under [release 02](release-02.md) decision 5. I checked the
closure of K22B-R01-01 to -08, the f807d557..C2 changes, the C2..H2 scope and the CI run at C2.
What review B-01 passed stays passed and was not re-reviewed. I applied AGENTS.md,
[006](../../006-development-process.md), [008](../../008-implementation-report.md) and
[012](../../012-review-methods.md). I read [review B-01](review-b-01.md), its
[brief 02](review-b-01/brief-02.md), owner choice B-02 and the
[implementation report](implementation-b-02.md).

**Implementer provenance.** Owner choice B-02 names Astra 6.3 as implementer. The report records
"Codex desktop, GPT-6 per session identification" and says it cannot verify the Astra designation.
That is an honest 006 record, not a finding. This review is by another model family, as decision 5
intends.

## Facts supplement

An owner-supplied Antigravity session (Opus 5.5 High, per the owner) collected commands and outputs
in `docs/development/work/K2.2/review-b-02/facts.md` on F. It is a supplement, not a review. F is not
an ancestor of this review's branch. I reran the items the owner named.

| Item | My rerun | Agrees with F |
|---|---|---|
| Ancestry | 0cfc3606, f807d557, 149ed7ef, d3142a0c and B are ancestors of C2; C2 of H2; H2 of F | yes |
| C2..H2 | One commit. Only `007-work-packets.md` (K2.2b row, one hunk) and the added `implementation-b-02.md`. `packet_tools.py candidate` with full C2, H2 and spec: `facts_verified` | yes |
| `gh run view 49015516762`, once | `completed`/`success`, `workflow_dispatch` on `claude/k2.2b`, head H2, job `verify` 19:20:43–22:07:41 UTC | yes |
| `review-b-01/controls.mjs` at C2 | Byte-identical output to F §4 command 1, exit 0 | yes |
| `review-b-01/identity.mjs` at C2 | `B block and six vectors match, distinct two-Effect identities: 4096`; both coordinates `malformed_envelope`; exit 0 | yes |

I found no content mismatch. F's closing notes say its push was held. F is now advertised on origin at the SHA
above. That is a later state, not a disagreement.

I relied on the rest of F without rerunning it:
- §2's per-commit file lists, protected paths and the 40 read digests in `adoption.json`;
- §3's artifact digest `eb6e069c…94a8` and `verify.json`: revision C2, `checks_passed`, 22 of 22 checks, 5,836 repository tests, 862 K2.2b, 363 K2.2a and 83 K2.1 tests, all with zero failures or skips;
- §4's `observations.mjs`, `reads.mjs` and `fixtures.py` outputs;
- §5's registration of every named row in its runner file and the spec checks.

## Closure of review B-01's findings

| Finding | Disposition | Evidence |
|---|---|---|
| K22B-R01-01 (P1) | **Closed** | Below. The corrected order holds on every new control path. K22B-R02-01 records a remaining evidence gap. |
| K22B-R01-02 (P1) | **Closed** | `src/coordinator.ts:3140–3168` answers in decision 2's order: visibility, `unknown_effect`, power, repeat, admission, then `execution_ended`, `not_committed`, `refused`. The admission answer returns before any plan. WD-LATE-cancel/fail assert the same attempt ID and receipt object, unchanged Execution version and snapshot, no withdrawal, `not_authorized` before `may_have_acted` after termination, and one invocation. `terminal-first` and `h-withdraw` fail them. |
| K22B-R01-03 (P2) | **Closed** | `observeOwn` carries `present` from the own descriptor that gates the single read. `coordinateText` (`src/outcome.ts:553`) rejects a present non-text value. Waits keep `optionalText`. Presence mode walks host prototypes and stops at the built-in roots without invoking a getter (`src/envelope.ts:293–306`, `src/effect-mode.ts:107`). Every value still accepted packs to the same bytes as before; only an own `undefined` coordinate, accepted at f807d557 as absent, is now refused. `h-presence` fails CI-PRESENCE-*. `h-retired` and `own-retired` fail AD-RETIRED. |
| K22B-R01-04 (P2) | **Closed** | `pair()` (`tests/admission-runs.ts:437`) snapshots Execution version delta, next position, policy version and epoch after each control, at invoke, after return and after the follow-up. It compares full retained rules and checks receipt object identity across the answer, pending row, view, duplicate and late withdrawal. F shows `copies`, `admissionVersion` and `reportVersion` each fail RV-PAIR. ABL-B12–14 maintain them, and CI ran the ablation file. |
| K22B-R01-05 (P2) | **Closed** | U counts the verdict and contract accessors and live Proxy descriptor/get traps, with all four asserted zero after each case. DB01-CHK-04 installs observable getters and counts reads and calls separately. F shows both injected variants fail and both controls pass. |
| K22B-R01-06 (P2) | **Closed** | Every test file B..C2 modified or deleted maps to a row of the cumulative map: 23 kernel test files, 2 operation-contract files, 2 architecture tests. The six fixture files map to the reconciliation section. I sampled the changed test titles in ten files, including K21-1–4, P/R-INPUT, B-11 and decision 7 completion. Each has its row. The class count reads four, and read digests are now separate from production closure. |
| K22B-R01-07 (P2) | **Closed** | 002's work bound matches source. Each `intentOf` visits every accepted Outcome (`src/state.ts:571–589`). A successful attempt collects five times: entry, request construction, recheck, decision, apply. F's 5/85/325 visits are 5·H for H = 1, 17, 65. `pendingEffects` is O(H + N·(1 + A + F + W)) per non-terminal Execution. D, S and L are as defined. The bound is upper-bound and claims no index, fuel or timing. L-58 agrees. |
| K22B-R01-08 (P2) | **Closed** | The 002 plan paragraph, the plan and state headers, `ActionAttemptPlan`, the coordinator header, `identity.ts`, `inspection.ts`, zone analysis and fault scenarios now match the plan arms and AD-4B. I searched current sources, tests, 002, 017 and Layer 3 for retired-admission phrases. Every remaining mention is historical ("K2.2b removed …") or describes another boundary correctly. |

**R01-01 in detail.** I traced every callback-capable host read on each new control path at C2.

- **`decideConsent`** (`src/coordinator.ts:3091–3131`). The request accessors run first, then caller
  visibility, then the approve power through `hostMember` and its list reads, then `approver.namespace`
  at 3104. After that, only Kernel data is read: the basis, the text and decision checks on values
  already observed, the repeat lookup, `#decisionBlocked`, the record and the apply.
- **`withdrawEffect`** (3140–3168). Same shape. `caller.namespace` is read at 3151, before the basis,
  repeat, admission and eligibility.
- **`claimDispatch`.** No host argument.
- **`addPolicyRule`.** `readPolicyRule` refuses a Proxy and accessor members and reads own data only,
  so no getter runs. **`removePolicyRule`** takes primitives.

Consent and withdrawal are therefore the only new paths with a callback-capable read, and both finish
it before any decision.

The reader is live: `#executions` holds one mutable record per Execution, set only at creation.
Visibility and the power checks still come first. Attribution is one read, stored as the record's
approver or withdrawer. The owner's arms re-assert eligibility and pair uniqueness, so a stale plan
throws rather than committing.

My twelve extra schedules nest a call inside the namespace or power read of the outer control. All
give valid answers at C2: nested withdraw gives `repeat` with the same object, nested admission gives
`may_have_acted` with the same receipt, nested cancel gives `execution_ended`, nested approve gives
`repeat`, and so on. First-decision finality holds. For R01-01 I agree with the report's answers to
brief 02's questions 1 and 2.

## The f807d557..C2 delta

- **Production** (`git diff f807d557 C2 -- packages/kernel/src`, nine files). The two planner
  reorders, presence plumbing, `coordinateText` and presence mode are discussed above. The rest is
  comments. I found no change to the public surface, a plan shape, an apply arm, a receipt or
  identity bytes. One behavior is new: an authorized repeat, `may_have_acted` or `execution_ended`
  answer now reads the namespace first. A trusted host whose namespace getter throws now throws on
  those answers too, with nothing written. This is the read order R01-01 requires, not a defect.
- **Tests.** `admission-runs.ts` adds `trackedFixture`, `pair()` and ten rows. Their observations
  were committed in `d496ca60` before the runners in `096bc06d`, which does not touch the manifest.
  Other changes:
  - ABL-B12–14 in the ablation registry.
  - The U and DB01-CHK-04 counters.
  - `ambient-reads.test.ts` drops its two-argument filter, so the presence call is checked too. The
    expected list is unchanged, so this broadens the check.
  - Comment fixes.

  No assertion or exclusion was removed or weakened.
- **Records and fixtures.** `verification-b.json`: administrative path swap, four preserves pinned at
  0cfc3606, floor 5,823 → 5,836. That is +13, consistent with ten new rows and three ablation rows. `adoption.json`: 40
  read digests only (F §2), regenerated in its own commit, and the CI adoption and inventory checks
  passed. 002 and L-58 are reviewed under R01-02, -07 and -08 above.

## Declared search and probes

[controls.mjs](review-b-02/controls.mjs) adds no file and edits each variant in memory. From the
repository root at C2:

```sh
export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"
node --no-warnings docs/development/work/K2.2/review-b-02/controls.mjs             # about 4 min
node --no-warnings docs/development/work/K2.2/review-b-02/controls.mjs schedules   # C2 only
```

The schedules nest one call inside an authorized outer control's attribution or power read.
- Withdrawal outer, nested withdraw, admission, cancel or revoke.
- Consent outer, nested admission, approve, cancel or withdraw.

Each variant then runs every non-ablation manifest row (219). With `--import`, it also runs 780
tests in 13 runtime suites: the four admission runners, effects-acceptance/refusal/replay/dispatch/
binding, contract-admission, contract-oracle, poison-catalog and fault-oracle.

| Variant (one module, in memory) | Plausible mistake | Maintained result |
|---|---|---|
| `h-consent` | B-01's H consent order | CS-NS-approve-withdraw, -approve-deny fail |
| `h-withdraw` | B-01's H withdrawal order | CS-NS-withdraw-approve, WD-LATE-cancel/fail fail |
| `terminal-first` | R01-02 alone reverted | WD-LATE-cancel/fail fail |
| `late-consent` | namespace and basis after every consent decision | CS-NS-approve-withdraw, -approve-deny fail |
| `late-withdraw` | namespace and basis after every withdrawal decision | **219/219 rows, 780/780 tests pass** |
| `h-presence` | wait helper for the coordinates | CI-PRESENCE-account/resourceVersion fail |
| `h-retired` | value test for the retired option | AD-RETIRED fails |
| `own-retired` | own descriptor only, no prototype walk | AD-RETIRED fails |

Under `late-withdraw`, three of my schedules throw `plan refused: its Execution changed after the
plan was formed` through the facade. C2 answers them correctly. That is K22B-R02-01.

The search does not cover:
- nested depth two or more, or several nested calls in one getter;
- nested calls inside the request or key accessors;
- addPolicyRule as outer, since it runs no host code;
- the kernel sweeps, race search, mutation registries and static tests under the variants.

By source, no sweep or race scenario nests a call in a namespace or power read. The only
`get namespace` in the tests is CS-NS. The static planner check is discussed below.

U counts only the descriptor and get traps, as review B-01 asked. Other Proxy traps (`has`,
`ownKeys`, `getPrototypeOf`) are not counted. I note this as a limit of that oracle, not a finding.

## Per-criterion result (bounded)

| Criterion | Result | Basis |
|---|---|---|
| K22b-1 — real admission | **PASS** | R01-03 closed; B-01's other checks stand. |
| K22b-2 — overlapping grants | **PASS** | Passed in B-01; only a cost comment changed in `admission.ts`. |
| K22b-3 — exact consent | **PASS** | R01-01 consent side and R01-03 closed; `late-consent` and `h-consent` are killed. |
| K22b-4 — revocation and correction | **FAIL** | R01-01, -02 and -04 closed. K22B-R02-01: the withdrawal order under reentry is not pinned. |
| K22b-5 — dispatch ownership | **PASS** | Passed in B-01; the delta adds DE-PRE-CREATE and touches no fence. |
| K22b-6 — current claims | **PASS** | R01-02, -03, -07 and -08 closed. |
| DB01-CHK-01 | **PASS** | B block, six pins and 4,096 identities rerun at C2. |
| DB01-CHK-02 | **PASS** | Passed in B-01; unchanged. |
| DB01-CHK-03 | **FAIL** | R01-04 closed. The manifest's point set and exclusion are inaccurate (K22B-R02-01). |
| DB01-CHK-04 | **PASS** | R01-05 and -06 closed. |
| DB01-CHK-05 | **PASS** | R01-07 and -08 closed. |

## Findings

Paths use `src/` and `tests/` relative to `packages/kernel/` unless fully qualified, at H2. There is
one reviewer finding, P2. There are no owner-supplied findings. The facts supplement contains none.

### K22B-R02-01 — P2 — The withdrawal side of the corrected control order is unpinned

**K22b-4, DB01-CHK-03, review B-01's R01-01 required outcome, 006 principle 4, 012 mutation
registry.** See `src/coordinator.ts:3140–3168`, `tests/admission-runs.ts:1311–1331`,
`tests/admission-cases.json:14–20,36–43` and
[design check B-01](design-check-b-01.md) line 37.

**Counterexample.** Variant `late-withdraw` in [controls.mjs](review-b-02/controls.mjs) moves two lines.
`const namespace = caller.namespace; const basis = record.version;` now come after the repeat,
admission and eligibility checks, just before the withdrawal record. This keeps H's decision layout
and moves only the read and the basis. Review B-01 warned that this can leave stale decisions.

| Schedule: call nested in the outer withdrawal's namespace read | C2 | `late-withdraw` |
|---|---|---|
| withdraw by another caller | `repeat@4`, the inner object | throws `plan refused…`; one withdrawal at 4 |
| dispatcher admits the Effect | `may_have_acted`, the inner receipt, one invocation | throws; one attempt, one invocation |
| cancel the Execution | `execution_ended`, nothing recorded | throws; nothing recorded |

The variant passes all 219 manifest rows and 780 tests across 13 runtime suites. Under it, a valid
withdrawal again cannot complete in a legal order: R01-01's original defect class, on the
withdrawal path. Production at C2 is correct. The gap is that nothing maintained would catch the
regression.

**Mechanism.**
1. R01-01 was closed by the three listed counterexamples. Only CS-NS-withdraw-approve has withdrawal
   as the outer call, and a nested approval changes no withdrawal decision. So that row kills a basis
   bound too early but not decisions made too early.
2. The only structural guard, the static planner check in `control-commits.test.ts`, does not treat
   the required `namespace` member as a callback. It covered `#decideConsent` and `#withdrawEffect`
   at f807d557 and passed while both planners bound `basis` before reading `namespace`.
3. The manifest still declares B, K, C, I and A as the binding's only points (exclusion at line 41).
   Design check B-01 records the same premise for K22b-4: "Five locations suffice for one control".
   R01-01 found a sixth: a control's own host read. CS-NS rows use that point, but the declared search
   space was not amended. So no row sets out which nested controls can change each outer control's
   decision.

**Required outcome.**
- Declare the control-side host read as a point in the manifest, with its exclusions. Remove the
  "only points" claim.
- Pin the three withdrawal schedules above, with:
  - answers and retained object or receipt identity;
  - positions, versions and invocation counts;
  - for cancel, unchanged state.
- Add consent-side nested admission and cancel, which my schedules also exercise.
- Register `late-withdraw` and `late-consent` as ablation mutants with their expected killers.
- Record the static guard's known gap for required host members where its limits are stated.

No production change is required. If the owner prefers, an explicitly recorded limit can replace
this outcome (see the options below).

## Root-cause note (006 stop-and-redesign)

The rule fires. This is the packet's second CHANGES REQUIRED, and its only finding lies in the control
ordering corrected in round 2.

1. **Mechanism.** Ordering corrections are closed against the counterexamples listed, not against the
   property they violated. The property is that every decision follows the last callback on every
   path. The runtime corpus samples it with examples. The static guard enforces only the basis rule,
   and it does not model required host members as callbacks.
2. **Accepted design that allows it.** Design check B-01 accepted "five locations suffice" for
   K22b-4, and the manifest's exclusions encode it. That holds for one control relative to an
   attempt. It does not hold for a control relative to another control's host reads. The static
   guard's treatment of required host members predates K2.2b.
3. **Why earlier passes missed it.**
   - Review B-01 found the defect at the new point but phrased the outcome as three orders. Its
     warning about stale decisions was not turned into a check.
   - The implementer pinned exactly those orders.
   - No pass varied the nested control by its effect on the outer decision. Withdrawal's decision
     depends on repeat, admission and termination, none of which a nested approval changes.
4. **Owner options.**

| Option | What it means | Cost |
|---|---|---|
| (a) **Test-and-manifest correction** (recommended) | [Brief 03](review-b-02/brief-03.md): declare the point, add five rows and two registered mutants, record the static-guard gap. No production, design or Layer-3 change. | One small implementation round and a bounded delta review of test files. |
| (b) Accepted recorded limit | 017 records that reentry at control-side host reads is pinned only by the three CS-NS orders. Correct withdrawal order rests on code order. Trigger: any change to `#withdrawEffect` or `#decideConsent`. | No round. The surviving mutant stays known and unkilled, against 006 principle 4. |
| (c) Refined finishable claim | Restate K22b-4's ordering claim as the bounded search over B/K/C/I/A plus the three CS-NS orders, correcting the manifest exclusion. Accept with that narrower claim. | A manifest/claim edit (new C/H) and a short check. Same unkilled mutant as (b). |
| (d) Redesign the regression guard | Make the static planner check treat required host members as callbacks and enforce decisions after the last callback. | A tooling change to an accepted K1.x guard with its own soundness questions. 012 advises against building analyzers inside a feature packet. Not recommended here. |

No further patch round starts before the owner decides.

## Limits and handoff

I did not rerun full verification, sweeps, race search, the mutation registries, the ablation
children or the large suites under variants. I relied on CI run 49015516762 through F and my one
`gh run view`. The local search is stated above. It covers no asynchronous, cross-process, durable
or multi-coordinator schedule, real provider, UI or timing. The probes use repository code and Node
built-ins only. No third-party material was imported.

Review B-01 is preserved unchanged. The [correction brief](review-b-02/brief-03.md) applies if the
owner chooses option (a). No ledger change, integration or successor release is implied.

**Exact status for transcription**

K2.2b CHANGES_REQUESTED. Independent review B-02 (bounded delta) returned CHANGES REQUIRED at H
`9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2`, payload C `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd`.
K22B-R01-01 through K22B-R01-08 are closed. K22B-R02-01 (P2) is open. The 006 stop-and-redesign
rule has fired; the owner chooses among the root-cause note's options before any further round.

CHANGES REQUIRED
