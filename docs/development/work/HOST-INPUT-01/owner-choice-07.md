# HOST-INPUT-01 owner choice 07 — stop and redesign after review 03: a final cleanup round

Recorded 2026-12-14 by the owner's planning session (Claude Code desktop, `claude-opus-5-5`).

## Context

[Review 03](review-03.md) (Codex GPT-6, High, `02a6f6a6`) returned **CHANGES REQUIRED** for H3
`fe83d42ecc65f9c3d1e5ba1cc005b61f36397527`. HI-R02-01 to -05 pass. The production diff since round 2 is
comments only. No production defect and no P0. HI-R03-01 (P2) is a lost check: round 2's tree rewrite stopped
asserting that the outer byte-copy wrapper is frozen. HI-R03-02 to -08 are wording only: current records and
comments that describe more than the tests observe, or that still use the previous reader's vocabulary.

This is the packet's third CHANGES REQUIRED, so [006 stop and redesign](../../006-development-process.md#stop-and-redesign)
applies again. [Brief 04](brief-04.md) is held for this decision. Production has been correct in every
review's search since round 1. Three rounds went to evidence wording, and the same rule is restated in many
records, each of which can drift.

## The owner's answer

```text
OK, we can do the final cleanup round, I think we can just let GPT astra 6.3 to handle this, so it can
correct everything in detail as it want, and close it.
```

## Decisions

1. **Route: a final cleanup round, then close** (006, a refined finishable claim with a recorded limit for
   what remains). No redesign and no design check.
2. **Implementer: Astra 6.3,** at High, in a new session on `claude/host-input-01`. It takes over from the
   Claude Opus 5.5 implementer of rounds 1–3.
3. **Required:**
   - HI-R03-01: restore the frozen-wrapper assertion. Review 03's `bytes` and `bytes-c2` edits must fail a
     maintained test; the list-kind, member, refusal and plain-operand assertions keep working.
   - HI-R03-02 to -08: every line review 03 cites is corrected. The implementer chooses how for each item:
     correct the text, narrow it, delete it, point it to the one description in 002, or add a check.
     Brief 04's questions guide this. A change must not add a new claim that no test observes.
   - Production behavior does not change. Comments may.
4. **Review 04 is a checklist, by Gemini 4 Neon at XHigh** (Antigravity), one combined facts pass and review,
   in a new session; there is no separate facts pass and no GPT-6 review. It checks that HI-R03-01's edits fail,
   that each cited line in review 03 was resolved, that production code is unchanged apart from comments, and
   that nothing regressed in CI. It runs no new search for further claims. **Escalation:** if it finds anything
   other than wording (a production diff beyond comments, or a review-03 edit that no longer fails a test), it
   stops without a verdict on that item, and GPT-6 runs a bounded check of that item only.
5. **Further wording findings do not block.** If review 04 finds wording only (a claim too broad, a row missing,
   a reference imprecise) with no production defect and no broken check, the owner accepts it now as a recorded
   limit: the next report lists it in 017 or a follow-up, and the packet closes. A production defect or a broken
   check still blocks.
6. **Roles.** Gemini 4 Neon is the independent reviewer for review 04 (decision 4); it is a different model from
   the implementer. GPT-6 is called only under decision 4's escalation. GPT-6.3 runs the cleanup (009 Prompt C)
   after acceptance. The owner's words for this amendment: "do we still need the reviewer? Or can we let astra
   implement, and gemini do the whole review, since all the coding part is correct?", then "Yes, amend it".

Choices 01–06 and brief 01's stop rules remain in force.
