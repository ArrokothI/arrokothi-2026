# Implementation report — K2.2b, round 2

## Identity

- K2.2 authority and admission, WAITING_FOR_REVIEW on `claude/k2.2b`, origin
  [ArrokothI/arrokothi](https://github.com/ArrokothI/arrokothi). The owner assigned this correction
  in chat. [Release 02](release-02.md) and [brief 01](brief-01.md) at base B
  `b251dfeac82863c7dba640b1aa0d8fa955755630` (PR #82) govern with
  [design B-01](design-b-01.md) `872950b5`, its [check](design-check-b-01.md) `769ecd5e`
  (approved with five required changes), [choice B-01](owner-choice-b-01.md) `8f1609cc`
  and [choice B-02](owner-choice-b-02.md) at starting HEAD
  `0cfc3606c901b2a85aaa30c36f1e89bab614c922`. Process at that revision follows
  [006](../../006-development-process.md), [008](../../008-implementation-report.md),
  [012](../../012-review-methods.md) and [017](../../017-known-limitations.md).
- [K2.2a](integration-01.md) accepted at `5c038a6e1239e97cd493995ef160361f5e3ee9cd`,
  integrated at `7ccf588bd00214b5295cb26704a05a546a6978f8`. [Review B-01](review-b-01.md)
  and [brief 02](review-b-01/brief-02.md) at `d3142a0c` returned CHANGES REQUIRED for
  H `149ed7ef449cc99f671012fb27ab791c70763690`, C `f807d5577f1ffdfdff7c614aaff4b6e002aaf089`.
  B-02 decision 2 amends §1.5. No new design or design check.
- New C `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd`. H is the commit containing this report. Its entire allowlist is
  `docs/development/work/K2.2/implementation-b-02.md` and `docs/development/007-work-packets.md`
  (K2.2b row). Clean payload checked locally. Push awaits owner permission.
- 2026-12-12, Codex desktop, GPT-6 per session identification. The owner assigned this fresh
  implementation session directly. Choice B-02 names Astra 6.3, a designation I cannot verify here.
  No prior work on the packet, delegation, extra clone or private Claude project access.
  Local repository, shell, Git history and review probes on Darwin arm64. No independent review role.

## Brief 02 questions

1. **Last observation.** After own request reads, visibility and immutable intent lookup, check the
   appropriate power. The last host read on each authorized path is the required namespace. Keep
   that string for attribution. The Execution reader is live, and the intent and scope cannot change.
   Bind its current version, look up the first decision by Effect and contract or withdrawal by Effect,
   check eligibility and take the next position only after the read. A contrary decision returns the
   original object. Policy data is captured before reading the ledger. Claim has no host argument.
2. **History.** An authorized repeat returns the original withdrawal. Admission history answers
   `may_have_acted` even after termination. Neither writes. The terminal fence rejects a new withdrawal
   without either record and still blocks an attempt before any port call.
3. **Presence.** The same own descriptor that gates the single envelope read tells us whether a
   coordinate exists. Validate every supplied value. Leave wait interpretation and the guarded B
   encoding alone. For the retired option, the trusted host descriptor walk includes class prototypes
   and stops before Object and Function prototypes. Existence suffices without invoking the getter.
4. **Observations.** Compare full retained rules and ordered control results, then read the Execution
   version and next position, policy version and dispatch epoch after each control, at adapter entry,
   on return and after follow-up. Compare attempt IDs and receipt references, including the pending row,
   report, duplicate and late withdrawal. Count getter, trap and replacement accesses outside the reader
   that can catch them. Count calls through the follow-up.
5. **Reconciliation.** Compare B..C test hunks by family, separate content digests from production
   closure and reasons, compare fixtures by member, and trace plan kinds to apply arms. Count every
   accepted Outcome visited even with no intents, pending lookups even with empty histories and guard
   frames across Executions. Check the 0/16/64 series, pre-creation claims and policy, and AD-4B.

## Changes and coverage

The [first report](implementation-b-01.md) describes B..f807d557. The cumulative diff is
`git diff b251dfea d05f1b00aa9be360f5b4e199f0e8f02b95774dbd`. The delta includes the previous handoff, review and owner record,
then [manifest](../../../../packages/kernel/tests/admission-cases.json) `d496ca60` before
the runners, and the corrections below. [Verification](verification-b.json) pins the historical
records, changes the administrative report path and raises the repository floor by 13 to 5,836.

The Kernel owns these decisions. The [authority](../../../../mental-model/mechanisms/authority.md),
[action](../../../../mental-model/mechanisms/actions.md#withdrawal-and-remaining-responsibility),
[identity](../../../../mental-model/concepts/identity.md#acceptance-boundary-and-receipt) and
[value](../../../../mental-model/concepts/values.md) rules already require these outcomes.
The B-01 changes to Layer 3 and its index stand. No further definition, marker, Runtime, Driver,
deployment, SDK, guide or skill change. [002](../../002-implemented-kernel-baseline.md#admission-k22b)
records this internal binding. The public entry continues to refuse Effects.

### Review B-01 dispositions

Checks below are local observations at new C, using the [review probes](review-b-01/brief-02.md)
and the [maintained runs](../../../../packages/kernel/tests/admission-runs.ts). The two mutation
drivers assert the *old* survival result. Run their variants separately so the first detected
mutation cannot prevent the next from running.

| Finding | Change and deterministic check | Probe result |
|---|---|---|
| K22B-R01-01 | Both coordinator planners capture namespace before basis and repeat lookup. CS-NS-* checks one read, retained objects, positions, answers, next input and zero sends. | `controls.mjs` gave withdrawal at 4 then `withdrawn`, approval at 4 then withdrawal at 5 with later attempt blocked, and denial at 4 returned as repeated. No throw. |
| K22B-R01-02 | Under the original §1.5 the old order let the terminal check hide evidence. Under B-02 decision 2, withdrawal reads admission immediately after repeats. WD-LATE-cancel/fail check identity, no version change, powerless caller, no second attempt. WD-ENDED and WD-HIDDEN retain the negative cases. | `controls.mjs` returned `may_have_acted` live and after both endings with the same attempt and original receipt at 4, zero withdrawals and one invocation. |
| K22B-R01-03 | Envelope observation carries presence to coordinate validation. The factory uses the host walk in presence mode. CI-PRESENCE-* and AD-RETIRED cover data, accessor, omission, inherited and empty cases, fresh acceptance at 3 after refusal and zero retired getter calls. | `identity.mjs` returned `malformed_envelope` twice. B block and six pins matched, 4,096 distinct two-Effect identities. `controls.mjs` accepted omission and raised RangeError for undefined and object. |
| K22B-R01-04 | RV-PAIR adds snapshots through the internal live reader, obtained during setup with the apply wrapper restored in finally. B12–14 require APPROVE/APPROVE to detect each injected error. | `observations.mjs pairs` matched 25/25. Only REGRANT/APPROVE, APPROVE/REGRANT and APPROVE/APPROVE admitted. `copies` failed reference equality. `admissionVersion` and `reportVersion` independently changed the corresponding +1 to 0. All three exited nonzero as required. |
| K22B-R01-05 | U counts both accessors and live Proxy descriptor/get traps, retains revoked Proxy and healthy retry. DB01-CHK-04 installs observable replacement getters and counts reads and calls separately. | With `reads.mjs` preloaded in child mode, U failed on contract count 1 despite the caught exception. The replacement test failed on reads of both check and invoke. Each child reported one failed test. Both controls pass unmodified. |
| K22B-R01-06 | The cumulative map below covers the changed declarations, helpers and assertions found by B..C hunk comparison. | `fixtures.py` reproduced the fixed B..f807d557 counts, holds and single re-anchor. The correction delta is reconciled separately below. |
| K22B-R01-07 | 002 and L-58 count retained Outcomes, empty lists, actual string lengths, coordinator nesting and baseline work. AD-HISTORY holds one pending intent with empty attempt histories and admits exactly once at each size. | `observations.mjs count` gave 5/85/325 intent collection visits at 0/16/64 extra Outcomes. No index, fuel or latency claim. |
| K22B-R01-08 | 002 and comments in coordinator, plan, state, identity, zone analysis and fault scenarios now distinguish the bases, factory, check and receipt scopes. Checked against Plan, apply arms and current call sites. | DE-PRE-CREATE observed epoch 1, scope version 1 and zero pending. AD-4B observed Outcome 3, consent 4, admission 5, input 6, dispatch 7. No separate historical script for this prose check. |

**K22B-SELF-02-01 (additional, documentation).** `inspection.ts` described the public receipts
array as every receipt even though action admission appends to the attempt collection. Qualified
that comment, the public mint description and 002. Both WD-LATE rows check public positions
1–3 beside the internal receipt at 4. No change to the interface or stored facts.

### Cumulative old → new test map

Paths are relative to `packages/kernel/tests` unless stated. The shared `effects-kit` replaces
the hook spy with explicit rules, a claimed owner, a bound facade and check/invoke spies.

| Earlier test or family | Current observation or retirement |
|---|---|
| K21-1 three proposals in effects-acceptance | No contract check or invocation on acceptance replaces no hook or invocation. |
| K21-2/3 effects-refusal helper and precedence matrix | No check or adapter on refusal, including the precedence controls. |
| K21-4 effects-replay exact replay helper | Check and adapter counts unchanged across replay in place of hook and adapter counts. |
| effects-dispatch K21-5 pending row and unknown keys | Policy, null consent and admission receipt replace admittedBy. Exact request includes null coordinates. Unknown keys reach neither check nor adapter. |
| K21-6 failure isolation, duplicate and adapter reentry | Keep failed row and no retry. Duplicates carry original attempt ID and receipt, including inside invoke. AD-3 checks reference identity. |
| Same-Effect ×1/100 and other-Effect reentry, end during hook | Reenter the sole check. One guarded check for the same Effect, separate sends for distinct Effects, zero send after cancel/fail. |
| Refusing, throwing or malformed hook | Denied without allow, still pending, retry after grant. Unusable first port answers leave no row and clear the guard. Installation test now checks rereads too. |
| Decision 7 completion, 8 terminal, 9 positions | Withheld becomes policy denied in **completion**. Terminal attempts make no check. Next input moves 4→5 only on admission. Reports and duplicates consume nothing. AD-4A/B, AD-7.REFUSED, AD-8/9 cover consent, refusal, report and Outcome replay. |
| effects-surface and factory | Public construction ignores stale options and rules. Graph follows effect-mode and admission. AD-6 and AD-RETIRED refuse stale internal configuration. |
| contract-admission P/R-INPUT, shared refusalObservation and R-DIAG | Allow s.case. Valid P requires one check and exact invocation instead of two checks and hook. Invalid inputs retain permanent refusal, bounded diagnostics and no send. No hook counter. |
| R-REF and O, operation-contract cases.ts and expected-cases.json | Explicit r.op allow. Retirement moves inside the sole check before verdict. Four R-REF and seven O observations drop hook counts. O keeps zero checks and sends. |
| R-Q6 and U | cancel-in-hook retires into cancel-in-check-1. Other refusal order controls remain. Check-2 throw and digest divergence retire with check 2. U adds contract accessor and revoked Proxy. CS-CONTRACT covers a changed contract on a later attempt. |
| contract-kit B-9 and B-11, contract-ablation test and child | B-9 retires inside one check with one refusal and no invocation. Removed the check-2 deletion experiment because no second call exists. B-11 adds an explicit allow for the producer operation beside allow-report. |
| contract-oracle, fault-oracle and sweep/fault-{child,scenarios,oracle} | Child installs effect-mode. Single check replaces hook reentry, policy replaces withholding, nine further scenarios cover controls. Compare admission row, receipt, calls, probe and control answers. Class arithmetic below. |
| poison-catalog, ambient-reads and zone inventory/analysis | Policy and owner windows replace brand and hook. Deny uses unmatched operation. Guard optional host reads including presence mode, planner bases and contract callbacks. |
| control-commits, state-plans, owner-guards, race-search/harness and architecture landing-zone/state-ownership | Five planner entries and four arms added. Execution post-state checks apply only to plans naming one. Reader checks include scope, admission, consent and withdrawal. Graph and private fields follow the new modules and ledgers. |

### Fixture reconciliation

- The 13 K2.1 fault classes lose the hook call and the second check's call and answer.
  **Four** surviving labels change (before checking, call fault, answer fault and after checking).
  Four observations per retired class and four new admission controls give 398 − 12 + 4 = 390.
  Six state-owner families and two K1.3 families each gain nine tests. The cost source list swaps
  test-admission for effect-mode and adds admission. Only the attemptAnswer mutant's anchor and
  content ID change from B. File and killer lists stand.
- B..C retains all 1,272 member identities and statuses. Of 1,129 changed members, 711 change
  only production closure (708 add admission, three also replace test-admission with effect-mode).
  Separately 418 change traced read digests (378 landing-zone, 38 fault-oracle, two fault-sweep).
  Of these, 36 also change reasons naming oracle callback or initializer differences. 143 are
  identical. The four appended V-ENV holds remain unread with no credit.
- The repository generator ran at `096bc06dfdfda97b238e9f42ac120e9a8efaafc3` with
  `python3 -B scripts/packet_tools.py regenerate --revision <full SHA> --spec tests/fixtures/packet-tools/adoption.json --write`.
  It returned table_written, exit 0. The five ignored entries reported by the clean-tree guard
  (including .env) were temporarily relocated and restored. Relative to f807d557 only the 38
  fault-oracle and two fault-sweep read digests moved. No register, reasons, status, membership
  or killer change this round. Verified by comparing JSON by member and running the historical
  fixture probe both as pinned and with just its C constant substituted in memory.

## Validation and interpretation

At clean C, Darwin arm64, Node v26.10.0 from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`,
npm 11.19.1, Python 3.14.6. B..C changes 77 files, f807d557..C changes 31 including records.
`git diff --check` passed. No identity fixture was repinned. B comparisons of K0 and K0-candidate,
SDK, core, Kernel package, root manifest and lockfile were clean. The Kernel declares no dependencies.

| Local command or exact argv from verification-b.json | Result |
|---|---|
| `npm run typecheck` | exit 0 |
| k21-effect-tests | 83 passed |
| k22a-contract-tests | 363 passed |
| k22b-admission-tests | 862 passed |
| `node --test packages/kernel/tests/{ambient-reads,control-commits,host-members,waits-registration}.test.ts` | 195 passed |

These overlapping suites exited 0 with zero failures, skips, cancellations or todos.
Reproduce the probes from the root with the same Node. The last three observation modes
and both reads commands must fail on the injected variants as described above.

```sh
d=docs/development/work/K2.2/review-b-01
node --no-warnings "$d/controls.mjs"
node --no-warnings "$d/identity.mjs"
python3 -B "$d/fixtures.py"
for mode in pairs T3 T4 count stale mint append copies admissionVersion reportVersion
do
  node --no-warnings "$d/observations.mjs" "$mode"
done
K22B_REVIEW_READS_CHILD=1 node --no-warnings --import "./$d/reads.mjs" --test --test-reporter=tap --test-name-pattern="^U: every unusable" packages/kernel/tests/contract-admission.test.ts
K22B_REVIEW_READS_CHILD=1 node --no-warnings --import "./$d/reads.mjs" --test --test-reporter=tap --test-name-pattern="DB01-CHK-04: a port" packages/kernel/tests/effects-dispatch.test.ts
```

**012 coverage.** Deterministic execution, source tracing, controlled reentry and fault variants,
bounded pair search and current-description checks. K22b-1/3/4 and DB01-CHK-01/03/04 are covered
above, including single-check refusal and retained receipts. K22b-2 and DB01-CHK-02 retain the
720-order × seven-request set tests. Ignoring T3 or T4 admitted the respective forbidden c or a.
For K22b-5, equal-epoch, foreign and wrapped owners failed before the port. Stale epoch, mint fault
and append fault left no attempt or invocation and next position 4. The writer fence is independent.
K22b-6 and DB01-CHK-05 were checked against 002, L-46–58, the canonical owners and the affected
source and test comments. No other known in-scope issue remains.

The full verification command after permission and push is
`gh workflow run packet-verify.yml --ref claude/k2.2b -f revision=d05f1b00aa9be360f5b4e199f0e8f02b95774dbd -f spec=docs/development/work/K2.2/verification-b.json`.
CI results are pending. No local claim for full repository verification, archive, full sweeps,
mutation registries, race search or final corpus gate. No external fixture or E gate, third-party
reuse, new dependency or service. The largest remaining operational risk is history growth.
The 25 pairs cover two controls at C in F1 only, with the manifest exclusions. No general hostile
caller, timing, durable or cross-process claim. Settlement, retry and public Effects remain K2.3,
durability K3. No provider fidelity, UI, remote freshness or containment inference.

## Handoff

Ready for the owner's separate Claude review B-02 under decision 4, subject to CI. Full H,
advertised branch head and dispatch ID belong in the external handoff after owner approval.
No acceptance, integration or successor release by this session.
