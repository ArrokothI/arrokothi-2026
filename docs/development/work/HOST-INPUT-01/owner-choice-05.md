# HOST-INPUT-01 owner choice 05 — review 01's findings; round 2

Recorded 2026-12-13 by the owner's planning session (Claude Code desktop, `claude-opus-5-5`).

## Context

[Review 01](review-01.md) (Codex GPT-6, Extra High, `0c60b5e0`) returned **CHANGES REQUIRED** for H
`0b37bb91125172d659d2cea1666ff09bd390acac`. Blocking: HI-R01-01 to -04 (P1) and HI-R01-05 (P2).
Nonblocking: HI-R01-06 and -07 (P3). No P0. The reviewer found the Kernel's behavior correct in every
search it ran. Most blocking findings are records or tests that claim more than the code shows. This is
the packet's first CHANGES REQUIRED, so the stop-and-redesign threshold has not fired.

The reviewer's [brief 02](brief-02.md) asks for a full entry × position × state matrix for HI-R01-04. The
owner weighed it. Ordering across target states is enforced by structure: guard R1 requires each entry's
first statement to be the copy and its second the refusal return (HI-5 PASS, HI01-CHK-05 PASS in review 01).
The one dimension that structure does not cover is a nested field that one entry's own copy schema omits.

## Decisions

1. **All five blocking findings are required.** HI-R01-01 is fixed in code: the rule copier keeps one
   descriptor observation per supplied member and one length capture per host list, with the existing error
   precedence, presence and inheritance behavior. HI-R01-02, -03 and -05 close as brief 02 states.
2. **HI-R01-04 is bounded (option "b+").** Brief 02's HI-R01-04 row is replaced by:
   - For every entry that takes shaped host input, a **table-driven test generated from that entry's own copy
     schema**, not from a hand-written list. At every schema position, nested positions included, it supplies
     each forbidden shape (accessor, inherited member, Proxy, Proxy prototype, list hole where a list is
     declared) at one ordinary state. It pins the complete first answer (class, reason, path, ID), zero
     forbidden calls, and unchanged state of every affected target and pending work. A position added to a
     schema later is tested without editing the test.
   - One **wrong-channel mutant per entry**, each killed by the maintained tests.
   - The named gaps: `inspectEffects`, both rule lists (`accounts`, `revisions`), and an observable Outcome
     envelope.
   - Lookup precedence between two faulty fields is tested once at the shared reader.
   - Not required: crossing shapes with adverse visibility, powers, stale owner or simultaneous faults per
     entry. Review 02 does not reopen that scope.
   - The next report corrects round 1's coverage statement.
3. **HI-R01-07 is required if it is small.** Resolve the copier call to its expected export by symbol in both
   searches, and keep the shadowing control with a legal alias twin. If that needs more than symbol
   resolution in `zone-analysis.ts`, stop, record it as a limit under 017 L-11 and 006 principle 6, and go on.
   The structural argument in decision 2 depends on this guard.
4. **HI-R01-06 is not required.** Review 01 accepted the `not_held` reading for the inspection claim. The
   report states the two windows precisely. Changing the review-11 test is not required, because it would move
   corpus spans again.
5. **No design check.** This is a correction inside the approved design. The implementer answers brief 02's
   five questions in a short `design-02.md` as the first round-2 commit, applying decisions 2–4. No check runs.
6. **Review 02 is a bounded delta** over C..C2 and the five blocking findings, plus a check that nothing
   else regressed.
7. **Roles and effort.** The round-1 implementer (Claude Opus 5.5) corrects at High, Ultracode off. A Gemini 4
   facts pass runs at Medium. GPT-6 runs review 02 at High.

Choices 01–04 and brief 01's stop rules remain in force.
