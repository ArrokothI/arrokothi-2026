# Implementation report — K2.2b, round 1

## Identity

- **Packet:** K2.2b, authority and admission (K22b-1 to K22b-6). Records: [brief 01](brief-01.md) with the
  owner's answers; [release 02](release-02.md); [design B-01](design-b-01.md) at `872950b5`; [design check
  B-01](design-check-b-01.md) (Codex GPT-6, APPROVED WITH REQUIRED CHANGES, DB01-CHK-01 to -05); and
  [owner choice B-01](owner-choice-b-01.md) at `8f1609cc`, which governs: Q1 to Q8 answered, the five
  required changes, K2.1 decision 9 amended, no addendum and no second check. Process:
  [006](../../006-development-process.md), [008](../../008-implementation-report.md),
  [012](../../012-review-methods.md), [017](../../017-known-limitations.md).
- **Prerequisite:** K2.2a accepted and integrated (PR #80; receipt PR #81); the K2.2b release merged in B
  (PR #82).
- **Implementer:** Claude Code desktop, Claude Opus 5.5 (`claude-opus-5-5`), on the owner's Mac (Darwin
  arm64), 2026-12-10 to 2026-12-11, one session continued across context compaction. Node v26.10.0 from
  `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, npm 11.19.1, Python 3, `gh`. No subagents. It
  wrote design B-01; it is not the design checker or the reviewer.
- **Branch:** `claude/k2.2b`. Base B `b251dfeac82863c7dba640b1aa0d8fa955755630` (main after PR #82). The
  branch holds design B-01 (`872950b5`), the check (`769ecd5e`) and owner choice B-01 (`8f1609cc`), then
  the committed case manifest `341e34f2` (DB01-CHK-03: every row's setup, controls, expected answers and
  state changes, before any runner), then payload C `f807d5577f1ffdfdff7c614aaff4b6e002aaf089`: the build
  `d51b1324`; `b2857741`, the first H; and `f807d557`, which fixes the two checks Packet verify run
  [`48858452895`](https://github.com/ArrokothI/arrokothi/actions/runs/48858452895) failed at `d51b1324`
  (deviation 1). C therefore holds the first versions of this report and the 007 row, and H replaces
  both. No review verdict on the first candidate is recorded.
- **Candidate H:** the commit containing this report. C..H changes exactly the spec's administrative
  allowlist: this report and the 007 row.
- **Push:** the first candidate was pushed on 2026-12-11 with the owner's approval; C and H are pushed
  after the owner approves again, and H's SHA goes in the external handoff.

## Changes (B..C)

| Group | Files |
|---|---|
| **Admission.** The rule type, its validation and the set decision (§1.3); one policy contract `arrokothi.policy/k2.2b/1`; the per-scope ledger; consent keyed by (Effect ID, contract) with the first decision final; permanent withdrawal; the dispatch fence `{ epoch, owner }`; the admission commit with no foreign code, its row and its `effect_admission` receipt at the next acceptance position; one contract check (Q4); four new plan kinds and arms | `packages/kernel/src/admission.ts` (new), `coordinator.ts`, `state.ts`, `state-records.ts`, `plan.ts`, `effect-dispatch.ts` |
| **The factory.** `test-admission.ts` renamed `effect-mode.ts` (Q6); `declareTestAdmission`, its brand, `TestAdmission`, `AdmissionView` and the row's `admittedBy` removed; a configuration naming `admission` is a `RangeError`; the facade gains `claimDispatch`, `addPolicyRule`, `removePolicyRule`, `inspectPolicy`, `decideConsent`, `withdrawEffect`, and `attemptEffect` takes the owner | `packages/kernel/src/effect-mode.ts`; comments in `index.ts` and `operation-port.ts` |
| **Account and resource version (Q2, DB01-CHK-01).** Optional identity-text members of an operation Effect, observed once; base B's identity block unchanged and a guarded `effect-coordinates` part appended only when an Effect names one | `packages/kernel/src/outcome.ts` |
| **The case manifest and its runners.** 220 rows committed first (`341e34f2`); the shared run table, the family helper with the executed-set guard, four family runners and the ablation runner with its child | `packages/kernel/tests/admission-{cases.json,runs.ts,family.ts,matrix.test.ts,policy.test.ts,consent.test.ts,record.test.ts,ablation.test.ts,ablation-child.ts}` |
| **K2.1 and K2.2a tests, ported (DB01-CHK-04).** The kit installs a default allow rule and claims dispatch; K2.2a's manifest drops hook counts and check 2; the sweep's K2.2b scenarios and the oracle's admission controls; the post-install replacement witness | listed in the old-test map below |
| **Guards extended.** Planner, arm, commit and writer tables for the four plan kinds and five entries; `BASIS_READS` (a policy ledger's `version` and the fence's `epoch` as planner bases); `ACCESSOR_PLANNERS`; the host reads `approveScopes` and the stale `admission` member; the state-owner field list gains `#policies` and `#dispatch`; the surface probe's construction values and import graph follow the rename | `zone-analysis.ts`, `zone-inventory.ts`, `control-commits.test.ts`, `state-plans.test.ts`, `owner-guards.test.ts`, `ambient-reads.test.ts`, `poison-catalog.test.ts`, `race-search/harness.ts`, `effects-surface.test.ts`, `tests/conformance/architecture/kernel-{landing-zone,state-ownership}.test.ts` |
| **Packet-tool fixtures.** `value-cost-source-files.json` adds `admission.ts` and `effect-mode.ts` and drops `test-admission.ts`; the probe families that run `control-commits.test.ts` gain 9 tests (five entries and four arms), and `fault-oracle.test.ts` goes from 398 to 390 (below). `adoption.json`: four register entries for the four new oracle tests, unread under V-ENV with the BINDING-01 hold decision as K2.1's appended oracle tests are (the detector finds the child process in their run set), and the regenerated derived preserved table (1,272 members, statuses equal to B's; 1,129 members' derived `production_changed`, `reads` or `reasons` change because production reads now include `admission.ts` and `effect-mode.ts`) | `tests/fixtures/packet-tools/{value-cost-source-files,state-owner-controls,k13-controls,oracle-controls,adoption}.json` |
| **Documents.** Layer 3: action-dispatch ownership defined in the Admission entry of `concepts/actions.md` with an `OPEN(implementation)` marker, replacing `OPEN(unassigned)`; Q5's sentence and the ownership link in `mechanisms/authority.md`; `rewrite-index.md` (the dispatcher entry becomes the marker's entry; the policy entry points to 002 and 017); one search row in `reference.md`. 002: the summary, the Effect intent API, the operation contract's one check, and the new "Admission (K2.2b)" section. 017: L-46, L-48 and L-49 rewritten; L-53 to L-58 added. The ownership inventory counts 25 Kernel files | `mental-model/`, `docs/development/{002-implemented-kernel-baseline,017-known-limitations,kernel-ownership}.md` |
| **Packet records.** The verification spec | `docs/development/work/K2.2/verification-b.json` |

Preserved at B and checked by the spec: `tests/conformance/k0`, `tests/conformance/k0-candidate`,
`tests/fixtures/k0`, `packages/sdk`, `packages/core`, `scripts`, `tests/tooling`, `examples`,
`tests/archive`, `tsconfig.json`, every K2.2 record present at B, and every other packet's records; the
three design-round records are preserved at `8f1609cc`. **Ownership:** Kernel (the ledger, the decision,
consent and withdrawal records, the fence, the commit and receipt); the operation-contract port and the
adapter are unchanged. No Driver, Runtime or deployment change. The Kernel package stays dependency-free.
**Third-party material:** none incorporated; no dependency added.

## Why each criterion is met (implementer's assessment, not acceptance)

- **K22b-1 — one atomic, versioned admission with its receipt.** The commit is the last step before
  `invoke`, runs no foreign code, and applies one `action_attempt` plan whose arm re-asserts every check
  and appends one fully built row with its receipt. AD-1 (the row's fields), AD-2 (the fault sweep's eleven
  K2.2b scenarios judged by their complete decisions, and three oracle controls: a consumed position with
  no row, a row with no receipt, an adapter call before the apply), AD-3 (a duplicate returns the same
  receipt object and consumes nothing), AD-4A/B (position order), AD-5 (the cited consent position), AD-6
  (the factory refuses `admission`; the exports), AD-7.* (nothing recorded for each non-admitted answer,
  against a twin), AD-8 (an adapter report takes no position) and AD-9 (the Outcome receipt keeps its identity on replay
  after admission, later exchanges and cancellation).
- **K22b-2 — rules combine by set, never by order.** PG-PERM: every one of 720 orders of six rules gives
  each of seven requests one identical answer; PG-ALLOW-OVERLAP/-DISJOINT, PG-ATT-INCOMP,
  PG-CONSENT-COMBINED, PG-UNCONSTRAINED and PG-NONE are DB01-CHK-02's witnesses; administration rows and
  23 PG-SHAPE rows. Ablations B3, B4, B9, B10 and B11 turn their named rows red.
- **K22b-3 — exact consent.** CS rows: each changed coordinate, equal payloads, a contract change,
  duplicates of both kinds, both orders of approval and withdrawal, the reentrant cases, the hidden and
  powerless callers, and CS-VALIDATED-FLOW (validated request, then consent for the contract it named, then
  a fresh check). Ablations B5 and B6.
- **K22b-4 — withdrawal, revocation and correction ordered against admission.** RV rows: eight controls at
  each point B, K (both key fields, and Proxy descriptor and get traps), C, I and A; the nested same- and
  other-Effect cases; 25 distinct ordered pairs (RV-PAIR) with their declared exclusions; WD rows.
  Ablations B2 and B7.
- **K22b-5 — dispatch ownership.** DE rows: a claim at each point, the stale owner reused, no claim at all
  (and forged owners), the new owner on an admitted Effect, the epoch and pending checks. Ablation B1.
- **K22b-6 — claims.** The pages and entries listed under DB01-CHK-05 below; the dispatcher's
  `OPEN(unassigned)` marker is gone and one `OPEN(implementation)` marker takes its place; the other
  `OPEN(unassigned)` markers are unrelated to this packet.

## Owner choice B-01 and design check B-01

- **Q1 option A.** `concepts/actions.md` defines action-dispatch ownership (one owner per dispatch domain,
  an epoch only an explicit takeover advances, no record or send under a superseded epoch; an attempt
  admitted before a takeover stays) and makes whoever runs the dispatch loop a deployment role. The
  `OPEN(implementation)` marker names this binding's choice: one domain per coordinator, an integer epoch,
  a capability object compared by identity. The writer fence is untouched.
- **Q2** optional `account` and `resourceVersion`; **Q3** one policy contract; **Q4** check 2 dropped and
  `withheld` gone; **Q5** the first decision final, withdrawal permanent, stated in `authority.md`;
  **Q6** `approveScopes`, withdrawal under `cancelScopes`, host entries, the rename and the `RangeError`;
  **Q7** the 017 changes below; **Q8** no Prompt E. Each is implemented as stated.
- **Decision 3** (K2.1 decision 9 amended): an admission takes exactly one acceptance position and one
  receipt, after the Outcome and any consent decision and before later input (AD-4A/B, and the ported
  `effects-dispatch.test.ts` test); adapter reports and duplicate attempts take none (AD-3, AD-8); the
  validation refusal keeps neither (AD-7.REFUSED and K2.2a's unchanged R rows).

| Finding | Closed by |
|---|---|
| **DB01-CHK-01** absence-preserving identity | `outcome.ts`: base B's block is byte-identical and the `effect-coordinates` part is appended only when an Effect names a coordinate, with an `absent`/`present` tag per coordinate and the Effect's index. CI-B.* pin six SHA-256 identities computed at base B (zero, one and several Effects); CI-NEW.distinct/mixed/boundary cover account-only, resourceVersion-only, both, absent versus empty, changed text, mixed old/new Effects and injectivity across Effect boundaries; CI-REPLAY and CI-MUTATE cover replay and post-acceptance mutation; CI-STRUCT holds base B's block verbatim and checks the guard follows it. No K0, K0-candidate, K1 or K2.1 identity fixture changed. |
| **DB01-CHK-02** union and intersection | PG-ALLOW-OVERLAP (both sorted IDs cited), PG-ALLOW-DISJOINT (each allow admits its own request), PG-ATT-INCOMP (two incomparable attenuations: one request fails each, one satisfies both), PG-CONSENT-COMBINED, PG-UNCONSTRAINED and its account-constrained refusal. Ablations B9 (an attenuation ignored), B10 (allows intersected) and B11 (consent ignored) turn PG-ATT-INCOMP.a, PG-ALLOW-DISJOINT.a and PG-CONSENT-COMBINED.a2 red. |
| **DB01-CHK-03** race observations | The manifest was committed before any runner (`341e34f2`). Each observation separates the outer answer from the control's own answer (`ctl=`) and records rows, versions, receipts, consent and withdrawal positions and call counts. REGRANT re-adds the exact removed allow. The 25 RV-PAIR cases are distinct ordered pairs with stated exclusions; the initial owner, allow and consent rule are stated per fixture (F0, F1). Duplicate-after-withdrawal and first-approval-after-withdrawal are separate rows. The refusal and unusable port branches have their own rows (RV-*-C-REFUSAL, -C-UNUSABLE). K witnesses cover both key fields and both Proxy traps; the nested cases stay. |
| **DB01-CHK-04** semantic ports | The old-test map below. Retirement moved inside the sole check; cancellation and same-/other-Effect reentry ported to the check; check 2's divergence retired; the unusable-first-answer retry kept; cross-contract consent is CS-CONTRACT; the contract-field accessor and the revoked Proxy are new U rows; a post-install replacement of `check` or `invoke` is never called (new test). The no-position test is replaced by decision 3's; AD-9 keeps Outcome-receipt identity; the fault sweep reaches receipt construction, row append and counter advancement. `effects-ablation.test.ts` is unchanged. |
| **DB01-CHK-05** claims review | L-48 says withdrawal records a known disposition but does not discharge completion accounting; L-49 keeps the validation-refusal limit and drops it for admission; L-55 makes scope-wide authority and the unread `authorityContext` an explicit limit with a trigger; L-56 and 002 say trusted ingress validates the exact request first and the Kernel does not prove what a person saw, and the consent record keeps the approver's namespace; L-58 and 002's work bound cover the actual scans, string comparisons and the owner's cost, with no latency or hostile-input claim, and keep trusted policy administration and the accepted-value limits as distinct assumptions. 002's summary, Effect sections and one-check text agree. |

## The old-test map (DB01-CHK-04)

| K2.1 or K2.2a test (at B) | Now |
|---|---|
| `contract-ablation.test.ts` "with contract check 2 removed …, row B-9 fails" and its child | Retired with check 2 (Q4): the mechanism it witnessed is gone. B-9 now retires the revision inside the sole check (`contract-kit.ts`); the admission ablations B1–B11 replace it as mechanism witnesses. |
| `contract-admission.test.ts` R-REF "… retired before or inside the hook" (`retired-in-hook`) | `retired-in-check`: the revision is retired inside the sole check, before its verdict; the permanent refusal and no-send assertions are kept. |
| R-Q6 `cancel-in-hook` | Retired; `cancel-in-check-1` (kept) is the cancellation inside the sole check, and `effects-dispatch.test.ts` "an Execution ended during the contract check" ports the K2.1 test. |
| U `check-2-throws`, `check-2-other-contract` | Retired with check 2; U gains `contract-accessor` and `answer-revoked-proxy` (no trap runs). |
| O and R-REF rows with `hooks=` | The same rows without the hook count (`expected-cases.json`, 11 observations). |
| `effects-dispatch.test.ts` same-Effect re-entry ×N, other-Effect re-entry | Re-entry from the check, same counts. |
| "an admission that refuses or throws withholds …" | "an unusable first answer records nothing, and the guard is cleared" (throw, `null`, unknown verdict); "a policy denial records nothing …" covers the refusing hook's replacement. |
| "an Execution ended during the admission callback …" | "… during the contract check …". |
| "decision 9: attempts and reports mint no receipt …" | "decision 9, amended: an admission takes exactly one position and receipt; reports and duplicates take none", with AD-3, AD-4A/B and AD-8. |
| The terminal-fence test's `withheld` case | `denied` (no rule allows the operation). |
| Rows and duplicates asserting `admittedBy` or the bare `already_attempted` | The admission fields (`policy`, `consent`, `receipt`) and the duplicate's attempt ID and receipt. |
| `fault-oracle.test.ts` K2.1 attempt classes (13) | 10: the hook's call fault and check 2's call and answer faults are gone, and two classes are renamed for the sole check ("threw before the contract check", "threw after the contract check, before the admission was recorded"). The parts loop runs 4 tests per class, so 12 fewer tests; the K2.2b admission describe adds 4 (398 → 390). |
| `sweep/fault-scenarios.ts` "K2.1 attempt: the admission reenters the same Effect", "withheld by the admission" | "K2.2b attempt: the check reenters the same Effect" and "denied by policy", plus nine new K2.2b scenarios (consent, withdrawal, policy, dispatch). |
| `poison-catalog.test.ts` catalog using `declareTestAdmission` | Production admission with policy and owner windows; `deny` uses an operation no rule allows. |
| `effects-surface.test.ts` construction probe and import graph | A stale admission and policy rules offered and never read; the graph follows `effect-mode.ts` and `admission.ts`. Checks 1–4 unchanged. |
| `contract-oracle.test.ts` K2.2a classes naming check 1 and the hook | The sole check's classes. |

## Deviations and gaps found by CI

1. **Packet verify run `48858452895` at the first candidate `d51b1324` passed 20 of 22 checks and failed two.**
   Neither failure was a product or test failure: `repository-tests` ran 5,823 tests with 0 failed, and
   every other check passed, the kernel sweeps, race search and value-cost checks included. I had not run
   either check locally.
   - **`repository-tests`: catalog invalid.** The verify tool credits each test to the file whose code
     calls `test()` (K2.2a's deviation 1 met the same rule). The four family runners and the ablation runner
     delegated registration to `admission-family.ts`, which is outside the script's globs, so the runners
     reported "no result" and the helper was unselected. Fix: `admission-family.ts` now returns the cases
     (`familyCases`) and registers nothing; each runner calls `test(name, run)` itself. The tests, their
     names and the executed-set guards are unchanged (226 of 226).
   - **`registered-mutants`: one mutant not applicable** (355 killed, 1 `not_applicable`). The anchor of
     `oracle.disable-attemptAnswer` in `mutations.json` was the body of `CHECKS.attemptAnswer` before this
     packet added the four facade controls' answers to it (`sweep/fault-oracle.ts`), so it matched nothing.
     My recount checked the probes' test counts and killer names but not the mutation anchors. Fix: the
     anchor is the current body, and the mutant's content-keyed ID is recomputed with the tool's
     `mutation_key` (`mutation-a6182d4b…` → `mutation-16048c89…`). The case, its probe and its killer are
     unchanged.

## Design precision and deviations

Implemented as designed, with these choices the design left open (no change of meaning; 002 states each):

1. **`inspectPolicy(scope)`**, a read-only host entry returning the scope's version and its rules sorted
   by ID. Design §1.9 lists the other five entries; the PG rows and a host need to read the ledger. L-57
   lists it with the other host entries.
2. **Rule refusal codes and paths.** §1.3 says "refused with a code". The codes are `unsupported_form`,
   `accessor_member`, `unknown_member`, `missing_member`, `invalid_text`, `invalid_kind`, `invalid_list`,
   `invalid_consent`, `misplaced_constraint`, `no_constraint` and `unknown_policy_contract`, each with the
   member's path (the 23 PG-SHAPE rows). A rule is read from own data members of a non-Proxy object; its
   lists are kept sorted. An identical re-add answers `accepted: true, changed: false` at the same version.
3. **`decideConsent` answers `malformed_request`** for a decision other than `approve`/`deny` or a contract
   that is not identity text, after `not_authorized` and before the duplicate check.
4. **The dispatch fence** is one frozen `{ epoch, owner }` record that `claimDispatch` replaces whole:
   epoch 0 and no owner before the first claim. Any value other than the current owner, a forged frozen
   `{ epoch: 1 }`, `undefined` and `null` included, is `stale_dispatcher` (DE-NONE).
5. **The admitted answer** carries the receipt beside the attempt ID and the handoff; `already_attempted`
   carries the original attempt ID and the same receipt object (§1.7).
6. **The identity encoding** (DB01-CHK-01) is the `effect-coordinates` part: for each Effect, its index,
   then per coordinate a tag (`absent` or `present`) and its text, appended after base B's unchanged block
   and only when some Effect names a coordinate.
7. **The work bound** (DB01-CHK-05). The cited IDs are sorted by insertion sort, so the sort term is R²·L,
   not §4's R log R · L, and the scans also cover attempts, refusals and withdrawals and the arm's
   re-assertions. 002 and L-58 state the bound as built.
8. **Ablations B9–B11** extend design §4's B1–B8 for DB01-CHK-02. B2's edit moves the policy decision
   before the check; its observation is the owner's plan refusal rather than an admission, which still
   differs from RV-REVOKE-C's committed row.

**L-52.** This packet changes `@arrokothi/operation-contract`'s tests (`cases.ts`, `expected-cases.json`,
in `341e34f2`), which is L-52's trigger. Owner choice B-01 keeps L-52 in effect; the package's tests run
in the spec's `k22a-contract-tests` check, as in K2.2a.

No accepted design was found unfit beyond what owner choice B-01 already decided (the test hook and
check 2). No owner decision was found unimplementable.

## Validation and interpretation

- **Verification command.** `gh workflow run packet-verify.yml --ref claude/k2.2b -f revision=f807d5577f1ffdfdff7c614aaff4b6e002aaf089
  -f spec=docs/development/work/K2.2/verification-b.json`, dispatched after the push; its run ID is in the
  owner handoff and its result is not claimed here. The spec keeps K2.2a's checks, drops
  `contract-ablation.test.ts` from `k22a-contract-tests`, adds `k22b-admission-tests` (the five admission
  runners, the surface test, the fault oracle and the two architecture files), and raises the
  `repository-tests` floor to 5,823. Run `48858452895` at the first candidate: deviation 1.
- **Local runs at C** for the two checks that failed: the `repository-tests` catalog through the tool's
  own `catalog_run` is valid (244 files, none refused or unselected, summary consistent, 5,822 leaves
  passed); the re-anchored mutant applies exactly once, `oracle-probe.mjs attemptAnswer` passes on C
  (exit 0) and is killed with it applied (exit 17, by "an attempt scenario whose uninjected call answers
  otherwise is a violation"); the five admission runners 226/226; `npm run typecheck` exit 0;
  `corpus` `mappings_complete` in the pristine checkout (1,549 origins, 621 counterexamples, 26 families,
  415 members, 74 suite targets, 23 preserved).
- **Local runs at the first candidate**, whose tree differs from C only in the five admission runner
  files, `admission-family.ts` and `mutations.json` (Darwin arm64, Node v26.10.0, npm 11.19.1, Python 3).
  The guarded operations, there and at C, ran in this checkout made pristine as in K2.2a, by moving four
  ignored leftovers (`.env`, an archived `work/K1.1/`, two TOOLS-02 review logs) and an empty
  `.claude/worktrees/` out of the tree; all were restored.
  - `corpus` `mappings_complete` (1,549 origins, 621 counterexamples, 26 families, 74 suite targets,
    register 1,215 entries, no pending origin). `regenerate --write` at an earlier amend of the first candidate
    wrote the table committed there (above). Its first run, before that amend, refused "register entries differ from
    the recomputed matches": the four new oracle tests matched V-ENV and had no entry. That was the only
    difference (no stale key, no changed claim), and the candidate holds the four entries.
  - `inventory` `provenance_verified` and `coverage` `coverage_reported` (run before the `adoption.json`
    amend); the spec's `k21-effect-tests` 83/83,
    `k22a-contract-tests` 363/363 and `k22b-admission-tests` 849/849; tool tests 777 OK; refusal census
    358/358; oracle census 35/35; example tests 18/18; `npm run typecheck` and
    `npm run check:builder-docs` (75 Markdown files, 2,525 links/anchors), each exit 0.
  - `npm test` at a tree that differs from the first candidate only in the post-install witness (one test)
    and the fixture files: 5,822 of 5,822, 0 failed, skipped, cancelled or todo.
  - `npm run test:kernel-sweeps` on the Kernel and sweep files, which C does not change: exit inventory
    63/63; fault sweep 100
    scenarios, 24,135 runs, 0 violations (23 intercepted operations; K2.2a had 25, before its second
    check and the hook were dropped); poison sweep over 78 Kernel test files, 2,663 tests in each of the
    four modes, 0 zone firings.
  - The probe fixtures' counts and killers were recounted with the assertion reporter, as the probes
    count them: the changes are the ones listed above, and every killer still exists.
  - `git diff --quiet f807d557 b251dfea -- tests/conformance/k0 tests/conformance/k0-candidate
    tests/fixtures/k0 packages/sdk packages/core scripts tests/tooling examples tests/archive tsconfig.json
    package.json package-lock.json` exits 0; the Kernel package declares no dependency.
- **Not run locally:** the mutation registries other than the re-anchored case, the race search, the
  archive tests (they need the pinned evidence snapshot), and value-cost dimensions and continuations.
  Run `48858452895` ran all of them at the first candidate: registered mutants 355 killed (the 356th is
  deviation 1), refusal-guard and value-cost mutants `selected_cases_passed`, the race search, archive
  tests 4/4 and both value-cost checks passed. No source they read changed in C.
- **Claim limits.** The evidence is in-process and single-host. 017 L-46 to L-58 hold, L-47 and L-50 to
  L-52 unchanged. Nothing here claims settlement, evidence or retry (K2.3), durable or cross-process
  dispatch ownership (K3), remote policy, delegation (K4), multiple approvers or expiry, public Effects,
  that an adapter acts as `request.account`, or that a human saw what they approved.
- **Strongest remaining risk.** The work bound is honest but unbounded in history (L-58, L-35): every scan
  is linear in the Execution's Effects, and nothing caps them.
- **Third-party review under AGENTS.md:** none incorporated.

## Handoff

- Ready for independent review (Codex GPT-6, release 02).
- Base B `b251dfeac82863c7dba640b1aa0d8fa955755630`; C `f807d5577f1ffdfdff7c614aaff4b6e002aaf089`; H is the commit containing this report;
  the verified push SHA and the CI run ID go in the external handoff.
- No self-acceptance; the successor release stays with the owner.
