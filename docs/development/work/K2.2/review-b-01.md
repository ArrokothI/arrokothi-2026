# K2.2b — independent review B-01

**CHANGES REQUIRED** for corrected candidate H
`149ed7ef449cc99f671012fb27ab791c70763690`.

An authorized withdrawal can throw after a nested approval, leaving the Effect eligible
for dispatch. Separately, ending an Execution hides the required post-admission answer.
Both failures reproduce on unmodified C. The green verification run does not cover these
orders. The admission commit itself, the grant algorithm and the dispatcher fence held
under the checks below.

## Candidate and authority

Codex, GPT-6, independent reviewer-of-record session, 2026-12-12. I used the existing
checkout on `codex/k2.2b-review-01` from H, without delegation, another clone or access
to the private Claude project directory. No previous implementation review verdict.

| Item | Reviewed identity |
|---|---|
| B, main after PR #82 | `b251dfeac82863c7dba640b1aa0d8fa955755630` |
| [Design B-01](design-b-01.md) | `872950b57acc8cafa354bd04c23e9d8f871f03d0` |
| [Design check B-01](design-check-b-01.md) | `769ecd5e3600706be341c7080ebaa3fb7b4caf2f` |
| [Owner choice B-01](owner-choice-b-01.md) | `8f1609ccc3ec9fab4ff2edfd630534f817f485c2` |
| Case manifest | `341e34f2d947bfa38387a6c8085ff8183db00652` |
| Corrected payload C | `f807d5577f1ffdfdff7c614aaff4b6e002aaf089` |
| Reviewed H, `origin/claude/k2.2b` | `149ed7ef449cc99f671012fb27ab791c70763690` |

[Run 48858452895](https://github.com/ArrokothI/arrokothi/actions/runs/48858452895)
failed on `d51b13243e4335e99292be108bcec1052a0fa58c`. The first H
`b285774124192e30d49fb2f96deaf2b531106f76` receives no verdict here. Following the
owner's correction and request to proceed, I checked the replacement
[packet-verify run 48907538370](https://github.com/ArrokothI/arrokothi/actions/runs/48907538370).
Its checkout, revision, [specification](verification-b.json) and verification result agree
on corrected C. This verdict applies only to corrected H.

I applied the repository instructions, architecture and slice-audit skills, H's
[006](../../006-development-process.md), [008](../../008-implementation-report.md),
[012](../../012-review-methods.md) and [017](../../017-known-limitations.md).
[Release 02](release-02.md), [brief 01](brief-01.md) and design B-01 govern with owner
choice B-01 controlling amendments, including all five design-check requirements and
the change to K2.1 decision 9. I compared the [implementation report](implementation-b-01.md)
with the cumulative B..C changes and read the C..H administrative delta.
`scripts/packet_tools.py candidate` with the full C, H and spec returned `facts_verified`.
Only the 007 row and the report change after C. Neither supplies independent acceptance.

## Per-criterion result

| Criterion | Result | Closure and limits |
|---|---|---|
| K22b-1 — real admission | **FAIL** | The structural commit and decision 9 pass. The hook and brand are gone. The deterministic stale-configuration refusal has one uncovered input under Q6, R01-03. |
| K22b-2 — overlapping grants | **PASS** | Set decision, sorted citations, 720 orders × 7 requests, independent union and intersection witnesses and targeted attenuation ablations. |
| K22b-3 — exact consent | **FAIL** | Immutable intent plus Effect ID and contract bind valid requests. The last host read can invalidate the decision and capture conflates a present invalid field with omission. R01-01 and R01-03. |
| K22b-4 — revocation and correction | **FAIL** | Earlier accepted withdrawal blocks, revocation is reread and correction alone leaves authority intact. Nested controls and terminal-after-admission break the answer contract. The bounded pair oracle also misses required facts. R01-01, R01-02 and R01-04. |
| K22b-5 — dispatch ownership | **PASS** | Structural identity checks at entry and commit plus the epoch assertion at apply. Stale, foreign, wrapped and forged owners and an injected stale plan made zero adapter calls. |
| K22b-6 — current claims | **FAIL** | Bounded review of current owners, 002, 017 and dependent descriptions found a missing cost dimension and superseded claims. R01-02, R01-03, R01-07 and R01-08. |

## Required design-check changes

| Requirement | Result | Disposition |
|---|---|---|
| DB01-CHK-01 | **PASS for the encoding** | Unchanged B block and six pins, guarded extension, typed presence tags, Effect index and length framing. R01-03 is a failure before packing. |
| DB01-CHK-02 | **PASS** | Disjoint, overlapping, incomparable, combined-consent and absent-account examples distinguish the required semantics. |
| DB01-CHK-03 | **FAIL** | Manifest ordering, control order, REGRANT, K and pair membership checked. Equal positions can mask unequal receipts and the observations omit the two Execution version deltas. R01-04. |
| DB01-CHK-04 | **FAIL** | The one-check ports, position change, replay and fault sequence largely hold. The forbidden-read witnesses and old-test map fall short. R01-05 and R01-06. |
| DB01-CHK-05 | **FAIL** | L-48, L-49, scope-wide authority and trusted approval limits are explicit. The work bound and current plan descriptions need correction. R01-07 and R01-08. |

## Packet bounds and document accuracy

Using [the reference index](../../../../mental-model/reference.md), I traced Admission and
dispatch ownership to `concepts/actions.md`, receipt order to `concepts/identity.md`,
content equality to `concepts/values.md`, consent and control ordering to
`mechanisms/authority.md` and attempt, withdrawal and settlement to `mechanisms/actions.md`.
I checked the changed index and marker references, the surrounding protocol boundaries,
002's summary, proposal, public receipts, one-check and admission sections and 017 L-46–L-58.

- The old dispatcher `OPEN(unassigned)` gives way to the ownership rule and an
  `OPEN(implementation)` choice. One in-memory domain per coordinator and the separate
  Runtime writer fence agree with the binding. Q5's final decision and permanent withdrawal
  are stated. I found no added shipped-status assertion on a specification page.
- L-48 preserves a known withdrawal disposition while withholding completion credit.
  Denial likewise does not discharge completion. L-49 retains the exception for validation
  refusal. L-47 and L-50–52 retain their limits, including the dedicated contract suite.
  The six additions have rationales, triggers, owners and sources. L-55 describes scope-wide
  rules, unused `authorityContext` and the trigger for needing a narrower ceiling.
  L-56 and 002 assign prior validation to trusted ingress. The validated-request,
  approver attribution, fresh check and changed-contract cases do not establish what a
  person saw. Policy does not prove remote freshness.
- The Kernel package gains no dependency. I checked the production import delta, port
  shapes, factory boundary, export and declaration guards and SDK reachability. Provider
  schemas and protocol-specific types stay outside Kernel semantics. The public constructor
  still refuses Effects. The internal `AdmissionReceipt` does not enlarge the four public
  `ReceiptBoundary` members. No SDK, lockfile or K0/K0-candidate identity repin was needed.

## Evidence inspected and independently run

### Verification and provenance

I relied on CI for the full verify. The [run artifact](https://github.com/ArrokothI/arrokothi/actions/runs/48907538370/artifacts/16592132251)
had SHA-256 `efac2bb5ad2d0de371a9fae03d34b2fc993b1e41d1a2471437398e45c1def70d`.
Its `verify.json` reports `checks_passed`, exit 0, Linux x86_64, Node 26.10.0,
npm 11.19.1, Python 3.13.18. All 21 spec checks passed and the advisory area gate
reported. This includes tool tests, inventory provenance, corpus mappings, dimensions,
registered, refusal and value-cost mutation selections (356, 358 and 238), both censuses,
typecheck, repository tests (5,823 passed), dedicated K2.1, K2.2a and K2.2b tests,
Kernel sweeps, race search, both cost checks, archive, examples and builder docs.
I did not repeat those suites locally.

`341e34f2` adds the 220-row admission manifest and changes the two operation-contract
case/expectation files. The first admission runners appear in `d51b1324`. The correction
from the first H to C puts registration in the five runner files with their family helper
returning the cases, and re-anchors `oracle.disable-attemptAnswer`. I compared the actual
anchor, replacement, probe and killer. Only the anchor and content-derived ID change.
This verifies committed order, without inferring any uncommitted authoring history.

### Mechanisms and deterministic witnesses

- **Admission and ordering.** In `packages/kernel/src/coordinator.ts:3213–3241,
  3262–3279,3292–3349` both key reads finish before checking the current non-null owner
  by identity. The guard unwinds in `finally`. Unusable answers leave no row. A usable
  verdict reaches fresh owner and eligibility checks. Admission reads current scope
  rules and exact consent, prebuilds the receipt, plan and answer, applies and only then
  invokes the captured adapter. `state.ts:1307–1347` checks basis, currency, commitment,
  uniqueness, withdrawal, epoch, scope version, cited approval and position. One append
  retains the whole row before the position advances. A stale epoch alone triggered
  `STALE_PLAN` in the targeted variant. The separate refusal and report arms at
  `state.ts:1427–1455` advance no acceptance position and mint no receipt.
- **Amended decision 9.** I compared the old no-position assertion with
  `effects-dispatch.test.ts:378` and AD-1/3/4A/4B/7.REFUSED/8/9. With consent the order
  is Outcome 3, consent 4, admission 5, input 6, dispatch 7. Without consent it is
  3, 4, 5, 6. A duplicate returns the same attempt and receipt. A deferred first report
  changes handoff only in the visible row. Replay after a later exchange and cancellation
  retains the original Outcome receipt. The validation-refusal twin keeps neither a
  position nor an admission receipt. First-report finality, independent failures, the
  no-retry path and the incomplete-Outcome eligibility ablation survive.
- **Fault scope.** AD-2 and the altered-observation controls in
  `fault-oracle.test.ts:594–656` check the fault sweep, missing receipt, orphan position
  and pre-apply invocation. I also injected one throw before receipt freeze and one
  immediately before row append. Both left zero attempts, zero calls and next input 4.
  The counter follows the append as a plain assignment. Its effect is observed by the
  next position and checked structurally. The sweep does not inject arbitrary faults
  into plain assignments. L-28 applies. The private version write precedes append, so
  these results do not assert rollback of every internal field.
- **Policy.** PG-PERM rejects foreign X1, leaving five rules at version 5. q1 cites
  A1 and T1/T2, q2 denies by D1, q3 and q5 fail T2, q4/q6/q7 have no allow.
  PG-ALLOW-OVERLAP cites both IDs in order. Each disjoint allow admits its own input.
  The unconstrained and constrained no-account controls diverge. Combined consent and
  attenuation require both. B10/B11 challenge intersection of allows and loss of consent.
  B9 is broad, so I disabled only T3 and then only T4 while leaving both IDs cited.
  PG-ATT-INCOMP.c and .a respectively switched to admission. The common passing input
  rules out denying everything.
- **Consent and races.** I checked the CS coordinate, equal-payload, contract, contrary
  duplicate, both withdrawal orders and approval-after-withdrawal cases. A repeated
  decision survives withdrawal, a first one after withdrawal is blocked. I traced the
  eight single controls at B/K/C/I/A with the valid port, the unreachable pre-consent I
  cases, separate refusal and unusable branches, both key fields, own accessors and
  Proxy descriptor/get traps for revoke and claim, same-Effect C/I and other-Effect C
  reentry. The main observations distinguish a control's accepted position from a
  refused outer attempt. DE-NONE is before a claim, so I also tried an equal-epoch
  frozen object, another coordinator's owner and a Proxy of the actual live owner.
  All three were stale before the port.
- **Bounded search.** F0 starts with O1 at epoch 1, allow-report at v1 and Outcome 3.
  F1 adds needs-consent at v2, with no initial decision or withdrawal. REGRANT re-adds
  the same ID/content. An identical add preserves version and a second removal answers
  `unknown_rule`. I independently compared both registries with the ordered product of
  REVOKE, REGRANT, WITHDRAW, APPROVE and CLAIM at C under F1. Exactly 25 distinct rows
  matched including repeats. The admitted orders were REGRANT/APPROVE, APPROVE/REGRANT
  and APPROVE/APPROVE. The search excludes mixed points, DENY, NARROW, CORRECT, CANCEL,
  CONSENT-DENY, depth ≥3, asynchronous, cross-process, durable and multi-coordinator
  schedules. R01-04 limits what these observations prove.
- **Semantic ports.** I compared B's B-9 and R-REF retirement with retirement inside
  the sole check before the real verdict, including permanence and no send. The old
  check-2 divergence and corresponding ablation have no second call to target.
  R-Q6 cancellation and same/other-Effect recursion now exercise the check. I inspected
  unusable-answer retry and guard cleanup, CS-CONTRACT, policy denial, the surface
  guard and updated fault scenarios. R01-05 and R01-06 concern evidence still due.

### Fixture reconciliation

[fixtures.py](review-b-01/fixtures.py) compares the pinned blobs directly.

- `fault-oracle.test.ts:488–496,528–545` loses three of 13 attempt classes, the hook
  call and the second check's call and answer. Each had four observations (view,
  pending, calls, probe). Four admission controls are added at 626, 638, 644 and 651,
  hence 398 − 12 + 4 = 390. Four surviving labels change wording, including the first
  check's call and answer. I found no distinct surviving fault path removed.
- All 1,272 preserved identities and statuses match B. Of 1,129 changed rows, 711
  change only `production_changed` (708 add `admission.ts`, three also replace
  `test-admission.ts` with `effect-mode.ts`). The other 418 change `reads` in
  kernel-landing-zone (378), fault-oracle (38) and fault-sweep (2). Of those, 36
  fault-oracle rows also change `reasons`. The remaining 143 rows are identical.
  Only four unread V-ENV entries are appended to holds. They get no new credit.
  The report's explanation at line 41 is incomplete. Read digests and production
  closure are separate in `scripts/packet_tools.py:2894–2901,3000–3014` and changed
  callback/initializer reasons name the new oracle code. I found no dropped mapping.
- The cost source list adds the two current modules and drops the old factory. Six
  state-owner and two K1.3 family counts each gain nine for the five planner entries
  and four arms in `control-commits.test.ts`. Only those counts and the oracle count
  move in the three control fixtures. Their file and killer lists are intact.

### Independent probes

From the repository root with Node v26.10.0 from the requested Darwin arm64 installation,
run each file in a fresh process. The variants use in-memory module hooks only. The
tests and production files on disk stay at H. The probes document H observations,
including surviving mutations, so a corrected candidate can change their outputs.

```sh
export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"
d=docs/development/work/K2.2/review-b-01
node --no-warnings "$d/controls.mjs"
node --no-warnings "$d/identity.mjs"
node --no-warnings "$d/observations.mjs"
node --no-warnings "$d/reads.mjs"
python3 -B "$d/fixtures.py"
```

## Findings

Paths below use `src/` and `tests/` relative to `packages/kernel/` unless fully
qualified. All locations refer to H. There are two P1 findings and six P2 findings.
No owner-supplied supplements.

### K22B-R01-01 — P1 — A late namespace read breaks ordered consent and withdrawal

**K22b-3/4, Q5, design §§1.4–1.5, 002 lines 380–392.** See
`src/coordinator.ts:3102–3128,3148–3163`, `src/envelope.ts:275–292` and
`src/state.ts:816–818`.

[controls.mjs](review-b-01/controls.mjs) starts with one committed Effect, an allow,
required consent and the current contract. An authorized host supplies an own
`namespace` getter which returns the ordinary namespace after one nested call.

| Outer call | Nested call in getter | Result at H | Required after the nested call |
|---|---|---|---|
| approve | withdraw | Throws, withdrawal alone retained | Answer `withdrawn` |
| withdraw | approve | Throws, approval alone retained. Next attempt admits at 5 and invokes once | Retain approval at 4 and withdrawal at 5, block send |
| approve | deny same contract | Throws, denial retained | Return the original denial object as repeated |

Both planners bind the Execution version after reading powers, but read the required host
namespace **after** the duplicate and eligibility decisions. Host members permit ordinary
accessors. No scope forgery or failing getter is involved. The inner write changes the
basis. The owner's stale-plan check correctly rejects the outer plan, leaking an internal
exception through the facade. No accepted withdrawal was undone. The defect is that the
valid outer withdrawal could not complete in either legal order.

**Required outcome.** Finish all callback-capable host reads before the final decision
and basis, including attribution. Recheck duplicates and eligibility against that state.
Preserve visibility and power checks. Pin all three orders, retained identity, positions,
answers and subsequent adapter counts. Moving only the basis can leave stale decisions.

### K22B-R01-02 — P1 — Terminal state hides an admitted action from withdrawal

**K22b-4, design §1.5 lines 151–157, `mental-model/mechanisms/authority.md:52` and
`actions.md:47`.** See `src/coordinator.ts:3133–3137,3151–3159`, 002 lines 857–861
and `tests/admission-runs.ts:825`.

Admit once, then cancel the Execution or accept a subsequent `fail` Outcome. Withdraw
the same Effect as its authorized caller. Both traces in `controls.mjs` return
`{ withdrawn: false, reason: "execution_ended" }`. The attempt and its original receipt
remain in the view, one adapter call occurred and no withdrawal was written. The live
control returns `may_have_acted` with that receipt.

The terminal check precedes the admission lookup. It short-circuits the required
disclosure even though the history survives. WD-ENDED exercises an ended Execution
without an admission. RV-WITHDRAW-I/A exercise admission without a later terminal
transition. K2.1 decision 8 fences new attempts and does not erase past ones.

**Required outcome.** After authorization, preserve the post-admission answer with the
original attempt ID and receipt across terminal transitions. Keep the non-admitted
terminal case, no extra writes and no new send. Align 002's answer precedence and
test both terminal histories, including identity and the live control.

### K22B-R01-03 — P2 — Presence is lost before validation

**K22b-1/3, Q2, Q6 and DB01-CHK-01.** See `src/outcome.ts:450–452,489–493,553–557`,
`src/envelope.ts:244–266`, `src/effect-mode.ts:94–108`, 002 lines 652–653 and
`mental-model/concepts/values.md:90`.

[identity.mjs](review-b-01/identity.mjs) submits an otherwise valid proposal with
`account: undefined` as an own member, then omits the member on replay. H accepts the
first, stores `null` and returns the original receipt on replay. The same happens with
`resourceVersion: undefined`. The capture contract says a present non-identity-text
coordinate is malformed. `observeOwn` collapses absence and an observed `undefined`,
then the wait-field helper converts both to absence. Separately, `controls.mjs`
shows the internal factory accepts an own `admission: undefined`. The factory tests
only the value returned by `hostMember` despite promising to reject a configuration
naming that member. An object-valued stale hook does raise `RangeError`.

The actual framing held. I compared B's four-field source block byte for byte and
ran B's `captureOutcome` in memory against the six CI-B pins and C (omitted, empty,
one, three, await and emissions). No mismatches. The guarded extension adds an outer
field with indexed, tagged, length-framed components. I found 4,096 distinct identities
for two fixed Effects with each of four coordinates independently omitted or set to
empty text, `:`, `0:`, `present`, `absent`, a supplementary character or embedded NUL
text. CI-REPLAY and CI-MUTATE cover post-capture behavior. The counterexample concerns
invalid live input before this injective encoding.

**Required outcome.** Preserve presence through one observation at the new boundaries.
Reject present non-text coordinates and the named retired option. Test own data and
getter forms, ordinary omission, empty text, no reread and no accepted fact on malformed
input. Keep the old bytes and trusted-prototype rules. This finding requires no change
to unrelated historical wait semantics.

### K22B-R01-04 — P2 — RV-PAIR loses receipt identity and write attribution

**K22b-4, DB01-CHK-03.** See `tests/admission-cases.json:22–34,590–595` and
`tests/admission-runs.ts:171–176,211,218–247,333–350,385–389`.

[observations.mjs](review-b-01/observations.mjs) replaces the receipt returned from
`src/coordinator.ts:3191` on `already_attempted` with a new frozen copy. All 25 pair
observations still match, including APPROVE/APPROVE with an actual duplicate.
AD-3 outside the pairs detects the copy. Separately, deleting only the admission version
advance (`src/state.ts:1344`) or only the report advance (`:1452`) also leaves all
25 observations unchanged. This probe measures the pair oracle alone. Other guards can still detect these variants.

The grammar reduces receipts to positions before comparison. `rec` lacks a receipt,
`ver` is the scope version, rule contents are not compared and `measure` snapshots
calls before `again`. Correct control answers and next input do not establish retained
object identity or separate the Execution writes.

**Required outcome.** Keep both ordered control answers and the outer answer. Assert
actual retained policy facts, positions and deltas attributable to controls, admission
and report separately. Compare the actual receipt and attempt identity across answer,
row, duplicate and applicable late withdrawal. Check counts across the follow-up too.
Make the three variants distinguishable in the required evidence without exposing a new
public API.

### K22B-R01-05 — P2 — Forbidden reads survive the port tests

**DB01-CHK-04, Q4.** See `tests/contract-admission.test.ts:246–298`,
`tests/effects-dispatch.test.ts:222–231` and `src/operation-port.ts:87–90,114–131`.

[reads.mjs](review-b-01/reads.mjs) runs just the two named tests with in-memory edits.
Reading `answer.contract` before its descriptor check runs the throwing getter at
line 270. The trace contains “the contract accessor ran”, yet U passes. Its
`assert.fail` is caught and converted to the very `contract_unavailable` the row
expects. A revoked Proxy also throws on access and the ordinary Proxy has no trap
counter. A second variant rereads `mode.contracts.check` and `mode.adapter.invoke`
before calling the captured functions. Both methods differ at reread. The replacement
test still passes because it detects calls only. I found no such forbidden read on
the unmodified path.

**Required outcome.** Count the getter and live Proxy descriptor/get traps outside
the reader and assert zero after dispatch, including the unusable-answer case. Retain
the revoked Proxy witness. Replace installed methods with observable getters and
assert no read as well as no replacement invocation. Both injected variants must fail
their corresponding tests.

### K22B-R01-06 — P2 — The old-test map omits changed assertions

**Owner choice B-01 decision 2, DB01-CHK-04.** Compare
`docs/development/work/K2.2/implementation-b-01.md:105–125` with B..C.

- For the three-proposal K21-1 case, `tests/effects-acceptance.test.ts:42` switches
  the no-hook assertion to no contract check. The same observation changes in K21-2/3
  refusal and precedence cases (`tests/effects-refusal.test.ts:26,166`) and K21-4
  exact replay (`tests/effects-replay.test.ts:20,26`). No row maps these families.
- A valid P instance at `tests/contract-admission.test.ts:67–90` now requires one
  check instead of two and a hook, under an explicit allow. The P/R-INPUT setup and
  the B-11 producer allow in `tests/contract-kit.ts:175–182` are outside the O/R-REF
  manifest-count row. The map also calls the old `withheld` case a terminal-fence
  example. It belongs to decision 7 completion at `tests/effects-dispatch.test.ts:324–347`.

The map follows major hook retirements but misses changed observations in otherwise
retained tests. The sampled replacements remain meaningful. The missing deliverable
is traceability for each changed or retired test.

**Required outcome.** Reconcile the cumulative changed-test list with the map in the
next report, grouping shared changes by named family where unambiguous. Identify the
new observation or retired mechanism for each. Correct the completion label, count of
renamed classes and derived-field explanation described above.

### K22B-R01-07 — P2 — The published cost bound omits accepted Outcomes

**K22b-6, DB01-CHK-05.** See `docs/development/002-implemented-kernel-baseline.md:901–925`,
`docs/development/017-known-limitations.md:132` (L-58), `src/state.ts:490–499,570–588`
and `src/coordinator.ts:3223–3227`.

Put one Effect in the first accepted Outcome. Accept 0, 16 or 64 more `continue`
Outcomes with no Effects, then attempt that original intent. With the same one intent,
policy, key and no prior attempts, refusals, withdrawals or consents, `observations.mjs`
counts **5, 85 and 325** visits to the collection callback during the attempt alone.
`intentsOf` iterates the entire accepted-Outcome map and copies each intent list.
N in the formula counts only intents. The omitted work grows even when every listed
count is fixed. The same omission affects the other intent readers. The stated pending
term also vanishes when A, F and W are all zero.

The guard traverses nested frames for the coordinator, which can include other
Executions. The statement that accepted-value limits bound all compared text also
needs qualification given the unbounded trusted namespace in 002 lines 267–270.

**Required outcome.** Account for Outcome visits and baseline collection work,
coordinator guard depth and actual text lengths in 002 and L-58. Check related
entry bounds, including pending lookups with empty histories of attempts. Preserve
the distinction between trusted policy sizes and validated Runtime proposals.
A corrected bound suffices. No timing promise or new index is required.

### K22B-R01-08 — P2 — Current descriptions still prescribe retired behavior

**K22b-6, owner choice B-01 decision 3.** The following current descriptions conflict
with concrete candidate paths.

- `docs/development/002-implemented-kernel-baseline.md:383–392` describes a closed
  plan list and an Execution basis for every plan. Call `claimDispatch()` or add the
  first policy rule before creating any Execution. These use the dispatch epoch or
  scope version, respectively (`src/state.ts:1353–1356,1416–1419`).
- `src/plan.ts:527–528` says the test admission consumes no position and mints no
  receipt. AD-4B consumes position 5 and the very interface below requires a receipt.
  `src/coordinator.ts:41–46` still directs readers to `test-admission.ts` and a named
  test gate. `src/identity.ts:123–130` says no packet has built Effect admission.
  `tests/zone-analysis.ts:779` and `tests/sweep/fault-scenarios.ts:360` retain the
  brand or two-check description.

The new sections were added without reconciling the older general descriptions.
**Required outcome.** Update current plan, factory, receipt and check descriptions.
Distinguish the internal admission boundary from the public union. Preserve historical
records and verify current cross-references against actual plans and AD-4B.

## Limits and handoff

I did not rerun full verification, the large sweeps, all mutants or full permutation
suite. The local search comprised the fixed identity product, 25 paired schedules
and named mutations, single nested host callbacks, two terminal paths, the listed
owner, receipt and append variants, and the short history series. It does not cover
all possible getters or schedules, engine death, arbitrary VM faults, containment,
durability, distributed takeover, real provider calls, UI behavior, remote settlement
or wall-clock and heap limits. I checked fixture deltas and CI's regeneration evidence
without rewriting any fixture. The targeted probes used repository code and platform
built-ins. No third-party material was imported into the review.

This is the first implementation review. The failed initial CI run was not a review
round. The 006 stop-and-redesign rule has not fired. The [correction brief](review-b-01/brief-02.md)
is part of this review. No ledger change, integration or successor release is implied.

**Exact status for transcription**

K2.2b CHANGES_REQUESTED. Independent review B-01 returned CHANGES REQUIRED at H
`149ed7ef449cc99f671012fb27ab791c70763690`. K22B-R01-01 and K22B-R01-02 (P1)
and K22B-R01-03 through K22B-R01-08 (P2) remain open.

CHANGES REQUIRED
