# K2.2b — correction brief 03

This brief applies only if the owner chooses option (a) of review B-02's root-cause note.
006's stop-and-redesign rule fired at review B-02, and no round starts before that decision.

Correct the same released packet K2.2b on `claude/k2.2b`.
Base `b251dfeac82863c7dba640b1aa0d8fa955755630`. Reviewed H
`9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2` (payload C `d05f1b00aa9be360f5b4e199f0e8f02b95774dbd`).
The [review record](../review-b-02.md) is `docs/development/work/K2.2/review-b-02.md` in the same
commit as this brief on `claude/k2.2b-review-02`. Use the review commit supplied in the handoff.
K22B-R02-01 is open. K22B-R01-01 to -08 are closed. The record gives the required outcome and
counterexamples. The owner's decision on the root-cause options is the supplement this round needs.
[Owner choice B-01](../owner-choice-b-01.md) and [owner choice B-02](../owner-choice-b-02.md) continue
to govern.

Read this brief first. It changes tests, the case manifest, registered mutants and evidence text
only. Under owner choice B-02 decision 3 that needs no design note or design check. Apply 006 and 012.
Fix the mechanism, not only the listed schedules. Add each counterexample to the corpus. Give
additional in-scope defects separate provenance. If accepted behavior needs to change, stop and ask
the owner. Use 008 for `implementation-b-03.md` and 006 for new C/H, evidence and push handoff.
No successor release.

## Goal

The corrected control order holds in C2, but only the consent half is pinned. Make the maintained
corpus reject a regression of that order on both controls. Make the manifest's declared reentry
points match what the binding actually exposes.

## Criteria (finishable)

| ID | Criterion | Closes by | Evidence expected |
|---|---|---|---|
| B03-1 | The manifest declares a point for a call nested in a control's own host read (visibility, power or attribution). It drops "B, K, C, I and A are its only points" and lists the exclusions of the new point. | Deterministic check: the manifest is committed before the runners | `admission-cases.json` diff, committed first |
| B03-2 | For a withdrawal whose namespace read makes one nested call, three rows pin every legal outcome and the facts below. Nested withdrawal answers `repeat` with the inner object. Nested admission answers `may_have_acted` with the inner attempt ID and receipt, with one invocation. Nested cancellation answers `execution_ended` and leaves state unchanged. | Deterministic check | New CS-NS rows, answers, identities, positions, versions and invocation counts |
| B03-3 | For a consent decision whose namespace read makes one nested call, two rows pin nested admission (`already_attempted`, no consent) and nested cancellation (`execution_ended`). | Deterministic check | New CS-NS rows |
| B03-4 | Two registered mutants are each killed by the rows named. `late-withdraw` and `late-consent` read the namespace and bind the basis after the decisions. | Deterministic check, ablation registry | ABL rows with expected killers; review B-02's `controls.mjs` variants turn red |
| B03-5 | The static planner check's known gap is stated where its limits live: required host members such as `namespace` are not callbacks to it. No analyzer change. | Documentation check | Comment or limit text naming the gap and the runtime rows that cover it |

## Known counterexamples

- Review B-02's [controls.mjs](controls.mjs): schedules `namespace/withdraw`, `namespace/attempt` and
  `namespace/cancel` under the outer withdrawal, and `namespace/attempt` and `namespace/cancel` under
  the outer consent. Variant `late-withdraw` currently passes 219/219 rows and 780/780 tests.
- Keep every existing row, including CS-NS-*, WD-LATE-*, CI-PRESENCE-*, AD-RETIRED and RV-PAIR, and
  ABL-B12–14.

## Suspect design

Design check B-01 accepted "Five locations suffice for one control" for K22b-4. That holds for one
control against an attempt. It does not hold for a control against another control's host reads,
which R01-01 exercised. The correction should amend the declared search rather than add rows only.

## Questions before code

1. Which nested controls can change each outer control's decision? The schedules above are review
   B-02's answer for withdrawal and consent. Confirm them or extend them, with reasons.
2. Is depth one enough for the declared point? State the bound and its exclusions.
3. Which file holds the static guard's stated limits, so the gap sits beside them?

## Bounds

No production code, plan, apply arm, public surface, identity byte, design, Layer-3 or 017 semantic
change. Keep the one-check boundary, the fences, and the position and receipt rules. Raise
`verification-b.json`'s test floor by the rows added. Keep historical records unchanged.

## Stop conditions

Stop and ask the owner if:
- any new row fails at C2 unmodified, which would be a production defect;
- closing a criterion needs a production change;
- a mutant cannot be killed without changing the static guard.
