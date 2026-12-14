# HOST-INPUT-01 owner choice 06 — stop and redesign after review 02: a refined finishable claim

Recorded 2026-12-14 by the owner's planning session (Claude Code desktop, `claude-opus-5-5`).

## Context

[Review 02](review-02.md) (Codex GPT-6, High, `7c30be0b`) returned **CHANGES REQUIRED** for H2
`b0cb06ec0788505a2be07db9223651f1f72c97a4`: HI-R02-01 to -04 (P1) and HI-R02-05 (P2). No P0 and no production
regression; HI-R01-01, -02, -05 and -07 pass. This is the second CHANGES REQUIRED in the packet's refusal
evidence, so [006 stop and redesign](../../006-development-process.md#stop-and-redesign) applies.
[Brief 03](brief-03.md) is held for this decision.

The review's root-cause note: the advertised guarantee is broader than the observable used to verify it.
The owner agrees. Production behavior is correct in every search both reviews ran. Both rounds' findings
came from records and reports that described more than the tests observe.

## The owner's answer

```text
(b) Refined claim
```

## Decisions

1. **Route: a refined finishable claim** (006). No redesign, no new design check, no split.
2. **Claim table.** Round 3 adds one table, in `design-03.md` and carried into the next report. Each row is
   a claim that 002, 017, Layer-3 pages, code comments or the report make about host-input refusal, side
   effects, schema drift or sweep coverage. Each row names the maintained test, row or observation that
   checks it, and a control that would fail if the claim were false. A claim with no observation is either
   removed, narrowed to what is observed, or listed as unobserved with its 017 limit. No current record may
   contradict the table.
3. **Required changes,** as brief 03 states them except where this choice narrows them:
   - HI-R02-01: align `002-implemented-kernel-baseline.md` 844–845, `mental-model/concepts/values.md`
     223–224 and the reader comments in `host-input.ts` with the lookup-condition rule and the diagnostic
     hold. The approved answers do not change.
   - HI-R02-02: count every method of the fixture Driver (including `isSafeToReplace` and the cancellation
     callback) in the generated refusal tests, and exercise the optional `emissions` envelope field. Review
     02's `driver`, `executionId` and `emissions` modes must fail the generated tests.
   - HI-R02-03: the drift comparison also binds each position's kind (list or scalar), so that review 02's
     `accounts` and `revisions` modes fail. State exactly which drift is rejected.
   - HI-R02-04: correct the report's poison-scope sentence. No sweep extension.
   - HI-R02-05: compare the dispatch owner's epoch and owner across refusals, so that review 02's `owner`
     mode fails.
4. **Scope stays at owner choice 05.** One ordinary state; no cross-product with visibility, powers, a stale
   owner or simultaneous faults. Review 03 does not reopen that.
5. **Review 03 is bounded.** It checks the claim table against the tests and controls, the five findings,
   and that nothing regressed. If review 03's findings are only claim wording (a row missing, too broad, or
   without a control) with no production defect, the owner may accept them as recorded limits instead of a
   fourth round. A production defect or a broken control still blocks.
6. **Roles and effort.** The round-1/2 implementer (Claude Opus 5.5) corrects at **XHigh**, Ultracode off. A
   Gemini 4 facts pass runs at Medium. GPT-6 runs review 03 at High.

Choices 01–05 and brief 01's stop rules remain in force.
