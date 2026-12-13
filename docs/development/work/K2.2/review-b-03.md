# K2.2b — independent review B-03 (bounded delta)

**ACCEPT** for corrected candidate H3
`545575331a61b97aca08a4c3aa6231aa12904550`, payload C3 `c430333028732c2a11ff0f1ee076de0a8686e21a`.

K22B-R02-01 is closed. The manifest now declares point H, a control's own host read, with its
exclusions, and drops the claim that B, K, C, I and A are the only points. Five new CS-NS rows
pin the withdrawal and consent schedules that review B-02 found unpinned. Review B-02's
`late-withdraw` and `late-consent` variants now each fail maintained tests, and the registered
ablations ABL-B15 and ABL-B16 make exactly the same edits. Production at C3 is byte-identical to
C2. The round's own commits touch only tests, the case manifest, the ablation registry, comment
text and `verification-b.json`. C3..H3 is administrative. Packet verify at C3 passed. I found no
new defect in the delta.

## Candidate and authority

Claude Code desktop, Claude Opus 5.5 (`claude-opus-5-5`), reviewer of record for review B-03,
2026-12-12. Under owner choice B-03 decision 4, this is a fresh Claude session, not review B-02's.
I have not designed, implemented, planned or earlier reviewed K2.2b. I used the existing checkout
with a shell, Git history and `gh`, with no delegation and no extra clone. I read nothing under `~/.claude/projects`. The desktop app put its memory index into my context at
session start; I opened no file there and used none of it as evidence. Node v26.10.0 from
`~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, Darwin arm64.

| Item | Reviewed identity |
|---|---|
| B, main after PR #82 | `b251dfeac82863c7dba640b1aa0d8fa955755630` |
| Previous payload C2 | `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd` |
| Previous H2 | `9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2` |
| [Review B-02](review-b-02.md) record | `2530f9ed2e7a75b93ff717d0a16fe02d42394bf2` |
| [Owner choice B-03](owner-choice-b-03.md), the round's starting revision | `7575e25f17e32c06e03d022218805be698ff7661` |
| Case manifest, before the round-3 runners | `59d21bd9f5ed140112ae7354448d2d1d98819f38` |
| New payload C3 | `c430333028732c2a11ff0f1ee076de0a8686e21a` |
| New H3, `origin/claude/k2.2b` | `545575331a61b97aca08a4c3aa6231aa12904550` |
| Packet verify | [run 49040030040](https://github.com/ArrokothI/arrokothi/actions/runs/49040030040) |
| Facts supplement F, local branch `antigravity/k2.2b-review-03-facts` | `8a279c1c663f81c0f27a811ebf47bb06b3469951` |

**H3 in the handoff.** The handoff gave H3 as `45575331a61b97aca08a4c3aa6231aa12904550`. That is 39
hex digits and names no object. The 40-digit SHA with a leading `5` is the tip of
`origin/claude/k2.2b`, the CI run's head SHA and F's resolution. I reviewed that commit. This is a
transcription slip in the handoff, not a finding.

Remit: owner choice B-03 decision 3. I checked B03-1 to B03-5 of
[brief 03](review-b-02/brief-03.md), the two variants and their registered killers, production
identity with C2, the C2..C3 and C3..H3 scope, and the CI run at C3. I also looked for new defects
in the delta. What reviews B-01 and B-02 passed stays passed and was not re-reviewed. I applied
AGENTS.md, [006](../../006-development-process.md), [008](../../008-implementation-report.md) and
[012](../../012-review-methods.md). I read review B-02, brief 03, owner choice B-03 and the
[implementation report](implementation-b-03.md).

**Implementer provenance.** The report records "Codex desktop, GPT-6 per session identification",
continuing the round-2 implementer session under decision 4. It says it cannot verify the Astra 6.3
label. That matches decision 4's own wording and is not a finding. This review is by another model
family.

## Facts supplement

F's header records Google Antigravity with **Gemini 4 Neon**, effort XHigh. It collected commands and
outputs in `docs/development/work/K2.2/review-b-03/facts.md`. It is a supplement, not a review. F's
parent is H3, and F adds only that file. The handoff names `origin/antigravity/k2.2b-review-03-facts`,
but origin had no such branch when I fetched; F exists only as a local branch. F is not an ancestor of
this review's branch. I reran the items the owner named.

| Item | My rerun | Agrees with F |
|---|---|---|
| Ancestry | C2, `7575e25f` and C3 are each ancestors of the next; C3 of H3; H3 of F | yes |
| C3..H3 | One commit, `54557533`. Only `007-work-packets.md` (K2.2b row, one hunk) and the added `implementation-b-03.md`. Nothing under `packages`, `tests`, `examples`, `scripts`, `.github` or the package files | yes |
| `gh run view 49040030040`, once | `completed`/`success`, `workflow_dispatch` on `claude/k2.2b`, head H3, job `verify` 23:25:29–01:21:56 UTC | yes |
| `review-b-02/controls.mjs` at C3 | Exit 0 in 3 min 38 s. The output matches F §4 line for line, apart from the trailing whitespace F trimmed. See the variant table below | yes |

I relied on the rest of F without rerunning it:
- §2's per-commit file lists, the four protected paths and zero 64-hex strings removed;
- §3's artifact digest `6b423c20…504f` and `verify.json`: revision C3, `checks_passed`, 22 of 22
  checks, 5,843 repository tests, 869 K2.2b, 363 K2.2a and 83 K2.1 tests, all with zero failures or
  skips;
- §5's manifest comparison: the 233 C2 rows are identical at C3, seven rows are added and none
  removed, 240 in total (224 ordinary, 16 ablation), and the manifest at `59d21bd9` equals C3's;
- §5's registration of every named row in its runner and the spec checks that run each file.

## B03-1 to B03-5

Paths use `tests/` relative to `packages/kernel/` unless fully qualified, at C3.

| Criterion | Result | Basis |
|---|---|---|
| B03-1 — declared point and exclusions | **PASS** | `tests/admission-cases.json:20` declares H: "Inside withdrawEffect or decideConsent while reading the caller for visibility, power or attribution". Line 43 now reads "all: asynchronous interleavings", without the "only points" claim. Lines 44–45 list H's exclusions: one synchronous call at depth one, on the same Execution and Effect, only the listed schedules, no visibility or power getter coverage and no other outer entries. The grammar adds "CS-NS F0" (line 36). `59d21bd9` changes only this file and comes before the runners. `c4303330` does not touch it. |
| B03-2 — three withdrawal rows | **PASS** | `namespaceOrder` (`tests/admission-runs.ts:1335`). Its getter makes the inner call once (`reads.length === 1`) and snapshots the Execution, Effect view and pending list. After the outer return the snapshot must be unchanged, consents and refusals must be empty, and the attempt and withdrawal counts are exact. `withdraw-withdraw`: `wd@4\|wd-repeat@4`, where `wd-repeat` means the outer answer returns the inner record by reference (`withdrawText`). `withdraw-attempt`: the row and the outer `may_have_acted` share the inner attempt ID and receipt by `===`, with `calls=1/1`. `withdraw-cancel`: `cancelled@4\|execution_ended`, state `CANCELLED` at position 4, no withdrawal. Each has outer version delta 0 and next position 5/5. |
| B03-3 — two consent rows | **PASS** | Same runner. `approve-attempt`: `attempted:handed_off@4\|already_attempted`, no consent, and the row keeps the inner attempt ID and receipt, `calls=1/1`. `approve-cancel`: `cancelled@4\|execution_ended`, no consent. Outer version delta 0 in both. The consent `already_attempted` answer carries no attempt ID or receipt (`packages/kernel/src/coordinator.ts:3114`), so there is nothing more to compare there. |
| B03-4 — two registered mutants | **PASS** | ABL-B15 and ABL-B16 (`tests/admission-ablation.test.ts:159,165`) list the three withdrawal rows and the two approval rows. `lateAttribution` (line 68) yields byte-identical source to `controls.mjs`'s `late-withdraw` and `late-consent` at C3 (checked by applying both edits to C3's `coordinator.ts`). The harness requires every listed row to differ and fails on a missing observation. A new assertion ties each registry list to the manifest's `red=` text. Locally at C3, ABL-B15, ABL-B16 and the ABL family check pass. The variants turn the maintained rows red (next section). |
| B03-5 — static guard gap stated | **PASS** | The header of `tests/zone-analysis.ts` (lines 27–29) states that `checkPlanner` does not classify required host member reads such as `caller.namespace` and `approver.namespace` as callbacks. It names CS-NS-withdraw-\*, CS-NS-approve-\* and ABL-B15/B16 as the runtime cover. `tests/control-commits.test.ts:19–20` says the same in the planner summary. Both diffs are comment-only, as F §5 also shows. The power reads go through `hostMember`, which the static check treats as foreign code (control 25, `tests/control-commits.test.ts:546`). By analogy with control 25, a basis bound before a power read should already fail the static check, which leaves the plain attribution read as the gap the text states. I did not run a static probe for this. |

## The two variants and the registered killers

From the repository root at C3, with the Node path above:

```sh
node --no-warnings docs/development/work/K2.2/review-b-02/controls.mjs      # about 4 min
```

| Variant (one module, in memory) | Plausible mistake | Ordinary rows that differ, of 224 | Runtime suites, of 785 | Registered killer |
|---|---|---|---|---|
| none | C3 as committed | 0 | not run by the script; CI ran 5,843/5,843 | — |
| `late-withdraw` | attribution and basis after every withdrawal decision | 3: CS-NS-withdraw-withdraw, -attempt, -cancel | 781 pass / 4 fail | ABL-B15: all three |
| `late-consent` | attribution and basis after every consent decision | 4: CS-NS-approve-withdraw, -deny, -attempt, -cancel | 780 / 5 | ABL-B16: -attempt, -cancel |
| `h-consent` | B-01's H consent order | the same 4 | 780 / 5 | — |
| `h-withdraw` | B-01's H withdrawal order | 6: CS-NS-withdraw-approve, -withdraw, -attempt, -cancel, WD-LATE-cancel, -fail | 778 / 7 | — |
| `terminal-first` | R01-02 alone reverted | 2: WD-LATE-cancel, -fail | 782 / 3 | — |
| `h-presence` | wait helper for the coordinates | 2: CI-PRESENCE-account, -resourceVersion | 782 / 3 | — |
| `h-retired`, `own-retired` | R01-03 reverted or partly applied | 1: AD-RETIRED | 783 / 2 each | — |

Each runtime count includes one failing family check: the executed set must equal the manifest's
rows. All eight review B-02 variants now fail. At C2, `late-withdraw` was the only survivor. At C3 the
twelve direct schedules on unchanged production give the same answers review B-02 recorded at C2.
Under `late-withdraw` the three namespace schedules of the outer withdrawal throw the stale-plan
error. Under `late-consent` the four of the outer consent do.

Under `late-withdraw` and `late-consent`, every row that ABL-B15 or ABL-B16 names is among those
that fail. The registered mutants therefore agree with the maintained rows.

**Partial variants.** Brief 03 asks the implementer to fix the mechanism, not only the listed
schedules. To test that, I ran a probe of my own: six more variants of `coordinator.ts`, edited in
memory through a load hook as `controls.mjs` does, against `tests/admission-consent.test.ts` at C3.
The probe is not committed. Each variant moves the attribution read and basis past only part of the
decisions, or reads attribution late with the basis left early.

| Variant | Failing maintained rows (plus the CS/WD family check) |
|---|---|
| withdrawal: attribution and basis after the repeat check | CS-NS-withdraw-withdraw |
| withdrawal: after the admission check | CS-NS-withdraw-withdraw, -attempt |
| withdrawal: after the terminal check | CS-NS-withdraw-withdraw, -attempt, -cancel |
| withdrawal: attribution at the record, basis early | CS-NS-withdraw-approve, -withdraw, -attempt, -cancel |
| consent: attribution and basis after the repeat check | CS-NS-approve-deny |
| consent: attribution at the record, basis early | CS-NS-approve-withdraw, -deny, -attempt, -cancel |

Every decision that one nested call can change now has a row that fails when that decision moves
ahead of the attribution read. The exception is a nested attempt that records a permanent refusal
(`refused`). The report and the manifest's exclusions put that case outside the search. Only a
variant that moved the read between the `not_committed` and `refused` checks would depend on it.

## Delta scope

- **Production.** `git diff --quiet d05f1b00 c4303330 -- packages/kernel/src packages/operation-contract/src`
  exits 0. At both C2 and C3, `packages/kernel/src` is tree `56492d16` and
  `packages/operation-contract/src` is tree `9d67507f`. No path under
  `packages` outside a `tests/` directory changed.
- **C2..C3.** The first five commits are the starting state that brief 03 and owner choice B-03
  name. They are H2's administrative commit `9fcafa4c`, then review B-02's record `2530f9ed`, F
  `29490c22`, their merge `74224ded`, and owner choice B-03 `7575e25f`. Review B-02's record, brief,
  `controls.mjs` and F are byte-identical at C3 to their own commits. The round's two commits are
  `59d21bd9` (manifest only) and `c4303330`. `c4303330` changes:
  - two test files: `admission-runs.ts` (one runner and its registration) and the ablation registry
    `admission-ablation.test.ts`;
  - comment text only in `control-commits.test.ts` and `zone-analysis.ts`;
  - `verification-b.json`.

  The ablation harness moved from one row to a list. The existing fourteen ablations keep their
  single rows and manifest observations. Each listed row must now differ, a missing observation
  throws, and the registry must equal the manifest text. No assertion or exclusion was removed or
  weakened. The control-commits summary now says "modeled callback", a narrowing that matches the
  analyzer.
- **`verification-b.json`.** It swaps the administrative path for `implementation-b-03.md`. It
  preserves `implementation-b-02.md`, `review-b-02.md`, the `review-b-02` directory and
  `owner-choice-b-03.md` at `7575e25f`. The test floor moves from 5,836 to 5,843. That is +7 for five
  rows and two ablation rows, and it equals CI's repository count.
- **C3..H3** is administrative, as shown in the facts table above.

## CI

One `gh run view` of run 49040030040: `completed`/`success`, `workflow_dispatch` on `claude/k2.2b`,
head H3. Through F, the artifact verified revision C3 with `checks_passed`, 22 of 22. That includes
`registered-mutants`, `refusal-mutants`, `value-cost-mutants`, `kernel-sweeps` and `race-search`.
`profiles_not_run` lists `live-provider` and `large-memory-timing`, as before. `area-gate` is advisory.

## Per-criterion result (bounded)

| Criterion | Result | Basis |
|---|---|---|
| K22b-1 — real admission | **PASS** | Passed in B-02; production unchanged. |
| K22b-2 — overlapping grants | **PASS** | Passed in B-01; unchanged. |
| K22b-3 — exact consent | **PASS** | Passed in B-02; B03-3 adds the two consent schedules. |
| K22b-4 — revocation and correction | **PASS** | K22B-R02-01 closed: B03-1, B03-2 and B03-4. |
| K22b-5 — dispatch ownership | **PASS** | Passed in B-01; unchanged. |
| K22b-6 — current claims | **PASS** | Passed in B-02; the delta adds no claim beyond the stated limit (B03-5). |
| DB01-CHK-01 | **PASS** | Passed in B-02; identity bytes unchanged (production identical). |
| DB01-CHK-02 | **PASS** | Passed in B-01; unchanged. |
| DB01-CHK-03 | **PASS** | The manifest's point set and exclusions now match the binding (B03-1). Both variants are registered and killed (B03-4). |
| DB01-CHK-04 | **PASS** | Passed in B-02; unchanged. |
| DB01-CHK-05 | **PASS** | Passed in B-02; unchanged. |

## Findings

None. There are no reviewer findings, no owner-supplied findings, and the facts supplement contains
none. K22B-R02-01 is closed.

## Limits and handoff

- **What I did not run.** Full verification, the sweeps, race search, mutation registries and the
  large suites under variants. I relied on CI run 49040030040 through F and my one `gh run view`.
  My local runs were `controls.mjs`, the ablation and consent test files at C3 (60/60), and the
  partial-variant probe above.
- **What the search does not cover.** Like review B-02's, the search covers no asynchronous,
  cross-process, durable or multi-coordinator schedule, real provider, UI or timing. The new rows'
  getter also makes read-only inspection calls (`inspect`, `effectsOf`, `pendingEffects`) to snapshot
  state; only the inner control writes, as the grammar says.
- **Recorded limits.** Visibility and power getters, depth two or more, and request or key accessor
  reentry stay excluded in the manifest. Owner choice B-03 decision 6 assigns the structural fix to the
  follow-up packet: copy host inputs at entry, and close the static check's gap there.
- **Third-party material.** The probes use repository code and Node built-ins only. No third-party
  material was imported.

Reviews B-01 and B-02 are preserved unchanged. No ledger change, integration or successor release is
implied.

**Exact status for transcription**

K2.2b ACCEPTED. Independent review B-03 (bounded delta, owner choice B-03 decision 3)
returned ACCEPT at H3 `545575331a61b97aca08a4c3aa6231aa12904550`, payload C3
`c430333028732c2a11ff0f1ee076de0a8686e21a`, with Packet verify run 49040030040 passing at C3.
K22B-R02-01 is closed; K22B-R01-01 through K22B-R01-08 stay closed. No new findings. Production is
byte-identical to C2. Cleanup, owner discussion and integration remain pending; `next_release: none`.

ACCEPT
