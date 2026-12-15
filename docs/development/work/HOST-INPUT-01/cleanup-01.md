# Final cleanup 01 — HOST-INPUT-01 copy host inputs once at entry

**Cleanup complete. Integration awaits the owner’s manual merge.** [Review 04](review-04.md)
accepted exact H4 `3297b686f5934d0d52e46e30e2b2072c9f77ae4d`. Criteria HI-1 through HI-6 and
findings HI-R03-01 through HI-R03-08 passed under the combined record of [review 03](review-03.md)
and the fixed checklist of [owner choice 07](owner-choice-07.md). No HOST-INPUT-01 review finding
remains open. `next_release: none`.

## Mandate and identity

- **Product:** Antigravity
- **Model:** Gemini 4 Neon
- **Effort:** XHigh
- **Role and date:** Owner-delegated final cleanup ([009 Prompt C](../../009-universal-prompts.md#prompt-c--delegated-final-cleanup-close-or-reopen-and-push)),
  2026-12-14 (America/New_York), macOS (Darwin arm64), local Node `v26.10.0`
  (`~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node`), full local Git history and `gh`
  access to GitHub Actions. No subagents, no extra clones or worktrees, no agent transcripts or
  `~/.claude/projects` read, and no review verdict supplied.
- **Owner reassignment:** [Owner choice 07](owner-choice-07.md) decision 6 named GPT-6.3 for
  cleanup. The owner reassigned cleanup in chat verbatim:

  ```text
  got ACCEPT. Can we let gemini to do the cleanup?
  ```

  The owner then invoked Prompt C on `claude/host-input-01` (non-force push, ask before pushing),
  leaving manual merge, branch deletion, `main`, and any successor release to the owner.
- **Round-4 implementer provenance:** [Implementation report 04](implementation-04.md) (lines 21–22)
  records that the round-4 implementer identified itself as GPT-6 (fresh Codex desktop session, High
  requested), not Astra 6.3, which [owner choice 07](owner-choice-07.md) named. The owner’s handoff
  notes that review 04 noted this and that it does not affect acceptance (note: the written
  [review 04](review-04.md) at `39e176b489a5eb379567d5fdc6996e0dab686dfa` itself does not repeat
  that mismatch in its prose; the independent reviewer, Gemini 4 Neon, remained a distinct model
  family from GPT-6, and acceptance at H4 is unaffected).
- **Superseded review branch (not used):** `origin/antigravity/host-input-01-review-04` at
  `e30421782c97cc3072b005ed72f6439f2d1b6248` was an earlier ACCEPT run of the same checklist; it was
  not merged, not read, and not used.
- **Wording-findings rule:** Under [owner choice 07](owner-choice-07.md) decision 5, new wording
  findings are pre-accepted as recorded limits and do not reopen the packet; reopening requires a
  substantive defect with evidence. None was found in cleanup.

| Checked object | Revision |
|---|---|
| Release base B and observed remote `origin/main` (PR #85, [release 01](release-01.md)) | `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` |
| Prerequisite K2.2b integration (PR #83; [receipt PR #84](../K2.2/integration-02.md) at `3ac545d8d35d95a973d87e1ad229d5138b4ffa46`) | `d4eabf783a09359fa159651814d720ab3c3904f7` |
| [Payload C4](implementation-04.md) | `09bab95d2b3e3b005b0f9fab2b17f876113c062e` |
| Accepted H4 (pre-cleanup remote `claude/host-input-01`) | `3297b686f5934d0d52e46e30e2b2072c9f77ae4d` |
| Authentic [independent review 04](review-04.md) (`origin/antigravity/host-input-01-review-04-v2`, fast-forwarded onto `claude/host-input-01`) | `39e176b489a5eb379567d5fdc6996e0dab686dfa` |
| Acceptance transcription A in [007](../../007-work-packets.md) | `deb26ce1fca90dd4a4d8311c8be537575ada2069` |

Checked live remote refs via `git ls-remote origin`: `origin/main` remains
`a710f9c7b8f61ed6b4af31a639f1cdadc0460f78`, an ancestor of H4, with zero intervening commits or
conflicts. [K2.2b’s receipt](../K2.2/integration-02.md) and Git history agree: PR #83 integrated
K2.2b and PR #84 recorded its receipt before PR #85 merged [release 01](release-01.md) and
[brief 01](brief-01.md) at B. The three earlier review facts branches
(`origin/antigravity/host-input-01-review-01-facts` at `8afc2a1625df82132424bd6cf95bc2a640f72dcd`,
`review-02-facts` at `937a7a8960a63f710a3342a7efc78bd8b49f13ee`, and `review-03-facts` at
`da2e2cbac75411ece7f4f148b73b8a3fd613fb4c`) remain unmerged on their branches, as read by commit in
reviews 01–03.

Checked the cumulative `B..H4` diff (109 payload files, +17,039/−10,449 in `B..C4`) against
[release 01](release-01.md), [brief 01](brief-01.md), [design 01](design-01.md) as amended,
[design check 01](design-check-01.md), owner choices [01](owner-choice-01.md) through
[07](owner-choice-07.md), [designs 02–04](design-04.md), and reviews [01](review-01.md) through
[04](review-04.md):

- `python3 -B scripts/packet_tools.py candidate` with full C4, H4 and
  [verification.json](verification.json) returned `facts_verified`. `C4..H4` contains only
  [implementation report 04](implementation-04.md) and the HOST-INPUT-01 row in
  [007](../../007-work-packets.md).
- `claude/host-input-01` was fast-forwarded from H4 to `39e176b489a5eb379567d5fdc6996e0dab686dfa`,
  adding only [review 04](review-04.md). Commit A (`deb26ce1fca90dd4a4d8311c8be537575ada2069`)
  transcribed `ACCEPTED` naming exact H4 in [007](../../007-work-packets.md) only. Verified `H4..A`
  contains only `docs/development/work/HOST-INPUT-01/review-04.md` and the HOST-INPUT-01 status row
  of `docs/development/007-work-packets.md`.
- Post-A changes in this administrative commit are strictly this cleanup record, its link in
  [007](../../007-work-packets.md), and the in-place refresh of
  [014](../../014-owner-progress-summary.md). No code, test, spec, fixture, contract, historical
  record, or architecture file changed in cleanup. No new third-party reuse. The external handoff
  supplies the pushed head and verified remote SHA after owner-approved push.

## Kernel boundary and reference check

Inspected the cumulative mental-model diff (`B..C4`), [roadmap.md](../../../../mental-model/roadmap.md),
[reference.md](../../../../mental-model/reference.md), [rewrite-index.md](../../../../mental-model/rewrite-index.md),
[sources.md](../../../../mental-model/sources.md), and related Layer-3 and Layer-1/2 pages. The
accepted candidate already carries the required Layer-3 updates; no unreviewed reference update or
documentation correction packet is needed.

- **[Values](../../../../mental-model/concepts/values.md#in-process-value-capture) (`concepts/values.md`):**
  Updated `#fixed-semantic-limits` and `#in-process-value-capture` from [release 01](release-01.md)
  decision 2, [brief 01](brief-01.md) HI-1–HI-3/HI-6, and [owner choices 01, 02, 05–07](owner-choice-07.md).
  Adds the host entry-copy rule (`A host entry copies its inputs first`): plain own-data copies at
  entry before deciding, refusal of accessors, inherited declared fields, Proxy holders, and reached
  Proxy prototypes without invoking getters or traps, non-Proxy own-data arrays for caller/approver
  lists, separate list-content validation for policy rules, content-decision routing for scalar and
  byte-root Proxies, own error channels for scalar-only calls, and missing-field routing for absent
  requests, linking [002](../../002-implemented-kernel-baseline.md#host-inputs-host-input-01).
  Narrows the envelope rule (`The Runtime's Outcome envelope is read differently`, L-09) to the
  Runtime’s Outcome envelope and SDK wrapper envelopes.
- **[Authority](../../../../mental-model/mechanisms/authority.md#establish-identity-at-trusted-ingress) (`mechanisms/authority.md`):**
  Records that the Kernel copies the authenticated caller and request as plain data at entry after
  trusted ingress, with non-disclosing shape refusal and scoping still preceding protected lookups
  or diagnostics.
- **[Execution cycle](../../../../mental-model/mechanisms/execution-cycle.md#outcome-acceptance) (`mechanisms/execution-cycle.md`):**
  Records within Outcome acceptance ordering that copying the caller’s own fields at entry reads no
  Execution state.
- **[Roadmap](../../../../mental-model/roadmap.md#binding-01) and [sources](../../../../mental-model/sources.md):**
  Updated BINDING-01’s L-09 mapping note and provenance note to reflect that HOST-INPUT-01 moves
  host entry requests out of the envelope rule into plain-data entry copying, leaving L-09 on the
  Runtime’s Outcome envelope and wrapper envelopes.
- **Related pages checked (no update needed):**
  - Layer-3 concepts: `core.md`, `actions.md`, `identity.md`, `operations.md`, `roles.md`, `state.md`.
    Identity and equality preserve all plain-data bytes and IDs; action-dispatch ownership and
    capabilities (`SubmissionGrant`, `DispatchOwner`) remain identity-compared; `CoordinatorOptions`,
    Drivers, clock, and ports retain DEC-8 as documented in [002](../../002-implemented-kernel-baseline.md#host-inputs-host-input-01).
  - Layer-3 mechanisms: `creation.md`, `waits.md`, `lifecycle.md`, `actions.md`, `recovery.md`,
    `resources.md`, `output.md`, `communication.md`, `external-protocols.md`, `integration.md`,
    `evidence.md`. No wait, batch, cancellation, admission, recovery, resource, output, routing,
    or containment obligation contradicts the entry copy.
  - Navigation and open choices: `reference.md` already indexes `#in-process-value-capture` as the
    sole owner and no new canonical concept term was added; `rewrite-index.md` requires no `OPEN(...)`
    change (its K1.1 `KC1-DEC-6` row at line 220 is historical provenance).
  - Layers 1 and 2 (`README.md`, `kernel.md`, `runtime.md`, `driver.md`, `deployment.md`): the
    whole-system model and major abstractions are unchanged; no Layer-1/2 edit is warranted.

## Verification and evidence

**Inspected CI.** [Packet verify run 49410160195](https://github.com/ArrokothI/arrokothi/actions/runs/49410160195)
succeeded (`workflow_dispatch`, workflow head H4 `3297b686f5934d0d52e46e30e2b2072c9f77ae4d`).
Downloaded artifact `16832639148` (`packet-verify-09bab95d2b3e3b005b0f9fab2b17f876113c062e`,
expires `2027-03-14T22:34:57Z`) and verified its GitHub digest and member hashes directly:

| CI artifact / spec | SHA-256 |
|---|---|
| Artifact `16832639148` ZIP (GitHub digest) | `85c4f0bc51d001ced84e9a282487766427ce7f1f93a478e094a533c39c164371` |
| `run.txt` (checkout & revision = C4, exit 0) | `eb829bb748d1a0e8fc815529df7bbb811140d550328124bcbbcb0ef5fa2ab72b` |
| `summary.json` (`checks_passed`, 24/24) | `342ec5fce4914bd85400a3a610572695af68467efb8122189f419eac7cbf00c1` |
| `verify.json` (`result_reuse: false`) | `9828b4b2aa6d40b38cfebeb32f077d2205bb01120457e70c9d9669d670f9e5fa` |
| `verify.stderr.log` | `347ac43ffa7e5dabfe3e402db946db67e8e1bbec31f421545c8191a9daba2638` |
| [verification.json](verification.json) at C4 | `6c35c1d32a787af8a19276174eb82806e1619d0629b1d2ddcca17a6220656079` |

CI ran on Linux x86_64 with Node `v26.10.0`, npm `11.19.1`, and Python `3.13.18` (2026-12-14T22:35:20Z
to 2026-12-15T01:43:02Z). All 24 checks passed without reuse: `tool-tests` 777, `repository-tests`
5,996 (0 fail/cancelled/skipped/todo), `k21-effect-tests` 83, `k22a-contract-tests` 351,
`k22b-admission-tests` 861, `host-input-tests` 1,058, `host-input-map` 5, `archive-tests` 4,
`example-tests` 18, `registered-mutants` 322 cases / 393 kills (including `host-input.wrong-channel`
17/17 and `host-input.claim-controls` 20/20), `refusal-mutants` 358/358, `value-cost-mutants` 18/237,
`kernel-sweeps`, `race-search`, `value-cost-dimensions`, `value-cost-continuations`, `adoption`
(`mappings_complete`, 1,549 origins, 269 complete, 1,280 triaged, 0 pending adoption/revalidation,
23 preserved, 1,228 register entries, `rule_1: 0`), `inventory`, `dimensions`, `refusal-census`,
`oracle-census`, `typecheck`, `builder-docs`, and advisory `area-gate` (0 open origins, 0
`prose_pending` across `packages/kernel`, `tests/conformance/architecture`, and `tooling`; 0
ungated). The full CI workflow was not rerun locally. Excluded profiles (`live-provider`,
`large-memory-timing`) were not run.

**Local reruns.** Darwin arm64, owner’s Node `v26.10.0`, npm `11.19.1`. The executable tree
(`packages/`, `tests/`, `scripts/`, `tsconfig.json`, `package.json`, `package-lock.json`) remained
byte-identical to C4 throughout cleanup. All suites exited 0 with zero failures, cancellations,
skips, or todos:

| Command or spec check | Local result | CI at C4 |
|---|---:|---:|
| `packet_tools.py candidate` (C4, H4, spec) | `facts_verified` | — |
| `npm run typecheck` | pass | pass |
| `npm test` | 5,996 | 5,996 |
| `host-input-tests` | 1,058 | 1,058 |
| `k22b-admission-tests` | 861 | 861 |
| `host-input-map` | 5 | 5 |

- **[Review 03 probe](review-03/probe.mjs) (HI-R03-01):** `bytes` exited 1 (35/36, failing only
  `a copied byte wrapper is frozen` at `packages/kernel/tests/host-input-schema.test.ts:486`);
  `bytes-c2` exited 1 (35/36, failing only `a copied record is frozen` at historical C2 line 429).
- **Links, anchors, and whitespace:** Checked local Markdown links and heading anchors across
  `mental-model/`, `002`, `007`, `014`, `017`, `kernel-ownership.md`, and `work/HOST-INPUT-01/`,
  with missing-file and missing-anchor negative controls: all 2,533 local links across 66 files
  resolved with zero errors. Separately, `npm run check:builder-docs` passed (75 Markdown files,
  2,612 local links/anchors, 58 public package imports). `git diff --check` passed on `B..HEAD`.

## Process retro

- **Rounds to ACCEPT:** 4 ([review 01](review-01.md) CHANGES REQUIRED at H `0b37bb91`,
  [review 02](review-02.md) CHANGES REQUIRED at H2 `b0cb06ec`, [review 03](review-03.md) CHANGES
  REQUIRED at H3 `fe83d42e`, [review 04](review-04.md) ACCEPT at H4 `3297b686`). One design check
  ([design check 01](design-check-01.md)) approved with required changes before build.
- **Verdict flips:** none (no candidate’s verdict flipped).
- **Stop-and-redesign:** fired twice — after review 02 (second CHANGES REQUIRED in refusal evidence,
  resolved by [owner choice 06](owner-choice-06.md) route (b), refined finishable claim) and after
  review 03 (third CHANGES REQUIRED, resolved by [owner choice 07](owner-choice-07.md), final cleanup
  round and checklist review).
- **Findings by family:** production code was correct since round 1 (no P0 and no user-visible
  production defect in any review; round 1 also fixed an inherited-`accounts` policy-rule defect
  discovered in accepted K2.2b under `HI01-CHK-03`, and round 2 removed a duplicate internal
  descriptor query inside rule copying under `HI-R01-01`). Rounds 1–3 findings were otherwise
  evidence and wording findings:
  - Design check 01: `HI01-CHK-01` to `-10` (7 P1, 3 P2; design and evidence obligations, all
    resolved in round 1).
  - Review 01: `HI-R01-01` (P1, internal double descriptor read in rule snapshot), `HI-R01-02` and
    `HI-R01-03` (P1, wording/work-bound records), `HI-R01-04` (P1, evidence — per-entry refusal
    coverage), `HI-R01-05` (P2, evidence/records — old→new map omissions), `HI-R01-06` and
    `HI-R01-07` (P3, evidence/guard).
  - Review 02: `HI-R02-01` to `-04` (P1) and `HI-R02-05` (P2) — evidence and wording claims
    exceeding what tests observed.
  - Review 03: `HI-R03-01` (P2, evidence — lost outer byte-wrapper freeze check during round 2’s
    tree rewrite) and `HI-R03-02` to `-08` (6 P1, 1 P2, wording only — duplicated comments and
    descriptions drifting from witnesses).
  - Review 04: zero findings.
- **One change to try:** state each rule once (in [002](../../002-implemented-kernel-baseline.md))
  and link to it.

| Role | Recorded product, model and effort |
|---|---|
| Release, brief 01, owner choices 01–02 & 05–07 | Owner’s Claude Code desktop planning session (`claude-opus-5-5`). |
| Design 01 and builds rounds 1–3 ([reports 01](implementation-01.md)–[03](implementation-03.md)) | Same Claude Code desktop session (`claude-opus-5-5`); XHigh (round 1), High (round 2), XHigh (round 3), Ultracode off. |
| [Design check 01](design-check-01.md) | OpenAI Codex desktop, GPT-6 (effort unreported). |
| Facts passes 01–03 (`review-01`–`03-facts`) | Antigravity, Gemini 4 Neon, XHigh. |
| Independent reviews [01](review-01.md)–[03](review-03.md) | Separate OpenAI Codex desktop sessions, GPT-6; Extra High requested (review 01), High requested (reviews 02–03; no independent effort readout). |
| Round 4 build ([report 04](implementation-04.md)) | Fresh Codex desktop session, High requested; self-identified as GPT-6 (owner choice 07 named Astra 6.3). |
| Independent [review 04](review-04.md) (`review-04-v2`) | Antigravity, Gemini 4 Neon, XHigh (combined facts pass and fixed checklist). |
| Final cleanup 01 (this record) | Antigravity, Gemini 4 Neon, XHigh (reassigned by owner from GPT-6.3). |

## Limits and owner action

[017](../../017-known-limitations.md) L-09, L-11 and L-58 through L-61 remain in force:

- **L-60:** the no-host-code guarantee covers ordinary objects and detectable Proxies
  (`util.types.isProxy`); interceptor-backed objects and exceptional descriptor queries remain
  outside it.
- **L-59:** caller identity trusts the in-process host; a Kernel-issued verifiable caller handle
  (option C) is deferred until callers cross a process boundary.
- **L-61 and L-09:** Driver callbacks, clock, contract port and adapter still run host code
  mid-operation under their existing revalidation guards; Runtime Outcome envelopes and SDK wrapper
  envelopes retain the envelope rule.
- **L-11, L-58, and report 04 limits:** static rules R1–R5 are bounded syntactic guards; generated
  refusal tests exercise one ordinary state without crossing adverse visibility, powers, stale
  owners, or simultaneous faults; `dense`, `marker`, `descriptor`, `hidden`, and the review-11
  window limit remain recorded in [report 04](implementation-04.md). Excluded CI profiles did not
  run. No public Effect path, SDK change, isolation claim, or benchmark credit is established.

**Next owner action:** after push verification on `claude/host-input-01`, manually merge on GitHub,
verify the merge before writing an integration receipt, and hold the owner learning discussion.
Separate owner closure remains unrecorded for K2.1, K2.2a, and K2.2b. `next_release: none`; K2.3
remains `PLANNED` and unreleased.
