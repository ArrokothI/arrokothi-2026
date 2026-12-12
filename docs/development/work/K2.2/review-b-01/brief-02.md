# K2.2b — correction brief 02

Correct the same released packet K2.2b on `claude/k2.2b`.
Base `b251dfeac82863c7dba640b1aa0d8fa955755630`. Reviewed H
`149ed7ef449cc99f671012fb27ab791c70763690`. The [review record](../review-b-01.md)
is `docs/development/work/K2.2/review-b-01.md` in the same commit as this brief on
`codex/k2.2b-review-01`. Use the review commit supplied in the handoff.
K22B-R01-01 through K22B-R01-08 remain open. The record gives the required outcomes
and counterexamples. There are no owner supplements or unresolved authority decisions.
[Owner choice B-01](../owner-choice-b-01.md) at `8f1609ccc3ec9fab4ff2edfd630534f817f485c2`
continues to govern.

Read this brief first. Answer its questions in `design-b-02.md` and obtain the design
check when 006 requires it. Apply 006 and 012. Correct the underlying mechanisms,
add each counterexample to the corpus and reassess the whole cumulative packet. Give
additional in-scope defects separate provenance. If accepted behavior needs to change,
identify the earlier design and ask the owner. Use 008 for `implementation-b-02.md` and
006 for new C/H, evidence and push handoff. No successor release.

## Goal

Ensure authorized control calls complete in a valid order even when a host read makes
another call. Preserve the answer about a prior admission after the Execution ends.
Keep absence, exact receipts and write order observable across the whole boundary.
Bring the maintained evidence and cost claims into line with the actual implementation.

## Suspect design

The planners treat reading powers as the last callback even though attribution still
reads a host object. Withdrawal applies an eligibility check to a question about retained
history. Helpers discard member presence before validation. The evidence compresses
distinct facts into the same observable result, including equal receipt positions,
unusable answers and absence of replacement calls. The cost model starts counting at
intents, after the owner has already scanned every accepted Outcome.

## Questions before code

1. Where is the last host observation on each new control path? Which checks, identity
   lookups and plan bases must follow it? How will the corrected orders preserve
   visibility, power checks, immutable attribution and first-decision finality?
2. Which withdrawal answers describe history and which reject a new write? How does
   the terminal fence preserve evidence without enabling a new attempt?
3. How will the two new coordinates and retired configuration member preserve presence
   in one observation while retaining B's bytes and the trusted-host lookup rules?
4. Which comparisons distinguish the original receipt, retained rules, individual
   control changes, admission and report? How will tests observe forbidden reads even
   when an exception is handled or a replacement function never runs?
5. How will the changed-test map, fixture reasons, current plan descriptions and work
   bound be checked against source, including zero-Effect Outcomes and nested guards?

## Counterexamples to retain

- **01–02.** Use [controls.mjs](controls.mjs) for approve during withdrawal, withdrawal
  during approval and denial during a contrary decision at namespace capture. Assert
  the later attempt is blocked where required. Compare live, cancelled and failed
  post-admission withdrawal with terminal-before-admission and unauthorized controls.
- **03.** Exercise own undefined account and resource version followed by omission,
  as in [identity.mjs](identity.mjs). Include getters, empty text and the named
  undefined retired option in `controls.mjs`. Keep legacy identity and framing checks.
- **04.** Make equal-position copies and each missing version update in
  [observations.mjs](observations.mjs) observable. Retain the 25 distinct C pairs,
  controls, branch witnesses and exclusions. Record amended expectations before runners.
- **05.** Kill the swallowed contract getter and method rereads in
  [reads.mjs](reads.mjs). Verify zero Proxy traps independently of classification.
- **06.** Account for K21-1–4, P/R-INPUT, B-11 and the completion case in the
  cumulative map. Preserve surviving oracle classes, killers and V-ENV dispositions.
  [fixtures.py](fixtures.py) reproduces the reviewed delta.
- **07–08.** Trace the 0/16/64 empty-Outcome series, pending with no attempts,
  scope and epoch plans before any Execution, and AD-4B through current descriptions.
  Correct the bound and superseded prose without rewriting historical evidence.

## Acceptance and scope

Retain the one-check boundary, independent fences, one position and receipt per
admission, no position or receipt for duplicate attempts, reports or validation
refusals, unchanged public surface and provider-neutral Kernel. Demonstrate each
correction by a deterministic observation, a structural mechanism or a declared
bounded search. Recheck K22b-1 through K22b-6 and DB01-CHK-01 through -05.
