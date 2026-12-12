# Implementation report — K2.2b, round 3

## [Brief 03](review-b-02/brief-03.md) questions

1. **Which nested calls can change the decision?** For a committed Effect in F0, an inner
   withdrawal makes withdrawal a repeat, admission makes it answer `may_have_acted`, and
   cancellation ends eligibility. An approval can advance the version while leaving withdrawal
   legal. Removing the allow rule changes policy without deciding withdrawal. For consent,
   a first decision for the same contract wins even if contrary, withdrawal blocks with
   `withdrawn`, admission blocks with `already_attempted`, and cancellation ends eligibility.
   The existing rows cover the contrary decision, withdrawal under approval and approval under
   withdrawal. The five schedules in the brief supply the missing cases for these two variants.
   An attempt that records a permanent refusal could also block both controls with `refused`.
   That is outside the successful admission fixture and this bounded search.
2. **Is depth one enough?** Yes for distinguishing decisions taken before versus after one
   synchronous callback. One inner call can change the very fact the outer call must read.
   Point H covers visibility, power and attribution. The rows exercise one namespace getter on
   an authorized caller, on the same Execution and Effect. They exclude other host or request
   reads, multiple calls, recursion beyond one level, mixed points, policy changes, validation
   refusal, takeover, deadlines, asynchronous and distributed schedules. This is no general
   reentrancy guarantee.
3. **Where are the limits?** The header of `packages/kernel/tests/zone-analysis.ts` states the
   limits of the analysis. The planner summary in `control-commits.test.ts` describes its use.
   Required host member reads such as `caller.namespace` and `approver.namespace` can run a getter
   without counting as callbacks to the check.

## Identity

- K2.2b, authority and admission under K2.2, WAITING_FOR_REVIEW. [Release 02](release-02.md)
  and [brief 01](brief-01.md) at B `b251dfeac82863c7dba640b1aa0d8fa955755630` govern.
  [K2.2a](integration-01.md) accepted at `5c038a6e1239e97cd493995ef160361f5e3ee9cd`,
  integrated at `7ccf588bd00214b5295cb26704a05a546a6978f8`.
- [Design B-01](design-b-01.md) `872950b5`, [check B-01](design-check-b-01.md) `769ecd5e`
  (approved with required changes), owner choices [B-01](owner-choice-b-01.md) `8f1609cc`,
  [B-02](owner-choice-b-02.md) `0cfc3606` and [B-03](owner-choice-b-03.md) at the fetched
  starting revision `7575e25f17e32c06e03d022218805be698ff7661`. Process baseline there is
  [006](../../006-development-process.md), [008](../../008-implementation-report.md),
  [012](../../012-review-methods.md) and [017](../../017-known-limitations.md).
- [Review B-02](review-b-02.md) `2530f9ed2e7a75b93ff717d0a16fe02d42394bf2` returned
  CHANGES REQUIRED for H2 `9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2`, C2
  `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd`. It closed K22B-R01-01 through -08
  ([prior evidence](implementation-b-02.md)). The second return triggered 006. The owner chose
  option (a) for K22B-R02-01, with no new design note or check. Decision 5 corrects the facts
  supplement's provenance to Gemini 4 in Antigravity.
- C3 `c430333028732c2a11ff0f1ee076de0a8686e21a` on `claude/k2.2b`, origin
  [ArrokothI/arrokothi](https://github.com/ArrokothI/arrokothi.git). H3 is the commit containing
  this report. Its entire administrative allowlist is `docs/development/work/K2.2/implementation-b-03.md`
  and `docs/development/007-work-packets.md` (K2.2b row). Clean C3 checked locally. Push pending
  owner approval.
- 2026-12-12, Codex desktop, GPT-6 per session identification, continuing the round 2
  implementer session under decision 4. I cannot verify the assignment label Astra 6.3.
  Access through the shared Darwin arm64 checkout, shell, Git history, origin and repository
  probes. No delegation, extra clone, private Claude project access or independent review role.

## Changes and coverage

K22B-R02-01 (P2) affects the evidence for K22b-4 and DB01-CHK-03. The five attempt locations
miss a callback inside a control itself. Varying the inner call by the fact it changes exposes
a stale decision even when the planner binds a fresh version. I used 012's bounded schedule
search, explicit expected observations, retained reference checks and mutation tests.

- **B03-1.** Manifest-only commit `59d21bd9f5ed140112ae7354448d2d1d98819f38` precedes
  the runners. `packages/kernel/tests/admission-cases.json` declares H, its exclusions and seven
  observations. Comparing parsed row objects with C2 preserved all 233. The new total is 240
  (224 ordinary and 16 ablations). No removals, ports or fixture changes.
- **B03-2 and B03-3.** The five F0 rows below come from [controls.mjs](review-b-02/controls.mjs).
  In `admission-runs.ts`, `namespaceOrder` compares Execution, Effect and pending views inside
  the getter after the nested call and again after return. It checks one read, no consent or
  refusal, and the exact attempt and withdrawal counts. Every inner operation takes position 4.
  The next position stays 5 and the outer version delta is zero. All five matched at C2 with
  the new tests and again at C3.

| CS-NS row suffix | Required outer result and retained fact | Inner version delta | Checks / invocations |
|---|---|---:|---:|
| withdraw-withdraw | Repeat returns the same retained withdrawal object | 1 | 0 / 0 |
| withdraw-attempt | `may_have_acted` with the inner attempt ID and same receipt as the row | 2 | 1 / 1 |
| withdraw-cancel | `execution_ended`, cancellation retained, no withdrawal | 1 | 0 / 0 |
| approve-attempt | `already_attempted`, row has inner ID and receipt, no consent | 2 | 1 / 1 |
| approve-cancel | `execution_ended`, cancellation retained, no consent | 1 | 0 / 0 |

- **B03-4.** In `admission-ablation.test.ts`, ABL-B15 (`late-withdraw`) requires all three
  withdrawal rows above to fail and ABL-B16 (`late-consent`) requires both approval rows above
  to fail. Each moves the namespace read and basis together past the decisions, immediately
  before record creation. The harness checks the unchanged tree first, then requires a returned
  observation for each named row and compares the complete list of mismatches among those rows
  with the committed list. The family check compares the executed cases with the manifest.
- **B03-5.** Both guard files named in answer 3 point to the runtime coverage. Comparing each file
  after its initial block comment with C2 gave byte equality. No analyzer logic changed.
- [Verification spec](verification-b.json) raises the repository test floor from 5,836 to 5,843,
  preserves the prior report, review, supplement and decision, and names the new report for H3.

For the cumulative diff use `git diff b251dfea..c4303330` with the [round 1](implementation-b-01.md)
and [round 2](implementation-b-02.md) maps. C2 through `7575e25f` already contains the earlier
ledger, report, review, brief, probe, facts and owner decision. The six files described above
are the entire delta from that starting revision to C3. The Kernel source tree at C2 and C3
has the same Git object `56492d16aff9ca40380c54d11d932fda7224887a`. Plans, apply arms, the
public surface, identity bytes, one check, independent fences, acceptance positions and receipt
rules are unchanged. No impact on Layer 3, 017, migration baseline, guides, skills or dependencies.
No new legacy retirement or third-party material. No additional in-scope defect found.

## Validation and interpretation

Node 26.10.0 from the owner's local distribution, npm 11.19.1, Python 3.14.6. Reproducible
local checks from the repository root, with zero skips, cancellations or TODOs. Counts overlap.

- Before adding runners, `node --no-warnings docs/development/work/K2.2/review-b-02/controls.mjs schedules`
  matched 219/219 ordinary rows. During implementation with unchanged C2 production,
  `node --test packages/kernel/tests/admission-consent.test.ts` passed 42/42. The combined
  `node --test packages/kernel/tests/admission-ablation.test.ts packages/kernel/tests/control-commits.test.ts`
  passed 131/131. All exited 0, as did `npm run typecheck`.
- At clean C3 the exact `k22b-admission-tests` argv in the spec passed 869/869 (exit 0).
  The review script with each argument below exited 0 and printed the mismatches. Its twelve
  direct schedules on unchanged production retained the C2 answers. For the runtime column I
  ran `node --no-warnings --test --test-reporter=tap` with the script's 13 `SUITES`, adding
  `--import ./docs/development/work/K2.2/review-b-02/controls.mjs` before `--test` and setting
  `K22B_R02_VARIANT` to each variant for the negative runs.

| Script argument | Ordinary rows differing out of 224 | Runtime pass / fail | Runtime exit |
|---|---|---:|---:|
| `schedules` | 0 | 785 / 0 | 0 |
| `late-withdraw` | 3, exactly the three new withdrawal cases | 781 / 4 | 1 |
| `late-consent` | 4, both new consent cases plus CS-NS-approve-withdraw and CS-NS-approve-deny | 780 / 5 | 1 |

Each negative run also failed the CS/WD family comparison, accounting for the extra failure.
Neither variant survived. No stop condition arose. The strongest remaining risk is an unmodeled
host read elsewhere. Owner choice B-03 decision 6 assigns copying host inputs at entry, broader
reentry checks and closing the static gap to a separate packet.

## Handoff

Ready for independent bounded review B-03 under decision 3. The full suite belongs to Packet
verify at C3. No local full-suite result, external fixture preparation, gate or acceptance claimed.
After owner approval, supply B, C3, H3, the verified remote SHA and run ID externally. Independent
review and owner integration remain pending. No successor release.
