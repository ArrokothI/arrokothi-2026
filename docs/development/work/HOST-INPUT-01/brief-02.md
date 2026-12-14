Correct the same released packet HOST-INPUT-01 on `claude/host-input-01`.
Base `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78`, reviewed H `0b37bb91125172d659d2cea1666ff09bd390acac`.
Review record [review-01.md](review-01.md) in the same review commit as this brief on
`codex/host-input-01-review-01`. Open findings HI-R01-01 through HI-R01-05, with
nonblocking HI-R01-06 and HI-R01-07. Required outcomes and counterexamples are in that record.
Owner supplemental decisions none. Unresolved authority none.

Read the brief below first. Answer its design questions in `design-02.md` and get the design check
when 006 requires it. Apply 006 and 012. Fix the mechanism, add every counterexample to the corpus
and re-audit the cumulative packet. Record further in-scope defects separately. If the fix belongs
in accepted earlier design, say so and ask. Use 008 for the next report and 006 for new C/H and
evidence/push handoff. No successor release.

# Brief 02 — HOST-INPUT-01

## Goal

Give cooperative hosts one observation of each input throughout an entry decision. Make the
published contract and the checks precise enough to show which positions and calls it covers.

## Criteria

Retain [HI-1 through HI-6](brief-01.md) and [all ten required outcomes](design-check-01.md)
as amended by [design 01](design-01.md) and choices 01–04. Reconcile each review finding.

| Review ID | Closing check and expected evidence |
|---|---|
| HI-R01-01 | Show one descriptor observation per supplied rule member and one length capture per host list. Keep mixed error precedence, presence and inheritance tests. |
| HI-R01-02 | Derive each admission formula from all copied arguments. Show depth probes at fixed state and caller, including missing request members. |
| HI-R01-03 | Compare current records with executable holder, prototype, list, scalar, byte and exception twins. Preserve the approved outcomes. |
| HI-R01-04 | Check the §3/§8.7 entry and position matrix for omissions. Assert eligible twins, adverse order, zero forbidden calls, all affected state and subsequent positions. Kill the channel edit. |
| HI-R01-05 | Map each choice 01 before/after observation and maintain its test. Restore the hidden-identity plain comparisons. Check map descriptions against actual runners. |
| HI-R01-06/07 | Keep the two window mutants and the shadowed copier in the corpus. Report the exact claim and any remaining tooling limit under 006 principle 6. |

## Known counterexamples

Start with [the probe](review-01/probe.mjs) and [the shape search](review-01/shapes.mjs).
Carry forward the full inherited-accounts, callback, HI-3, K2.2b, ambient, sweep and mutation
corpus. Include the eight-field rule, both policy lists and actor lengths, empty prototype chains,
all-own Proxy prototype, inert diagnostic, wrong inspectEffects channel, both namespace throws,
character scan, hidden bad identities, separate report/inspection windows and local copier shadow.
Use the review's exact observations and its limits when converting the probes.

## Suspect design

The rule boundary inherited separate key validation and value retrieval from K2.2b.
A single call to a copier can still observe data twice. Coverage also fell between the reflected
method inventory, selected examples and the changed-file guard. None by itself checks all
entry/position obligations or catches an unchanged test whose meaning moved.

## Questions before code

1. How will one captured observation serve both error orders without a second host query?
2. How will each documented bound and refusal follow from the arguments and paths actually read?
3. What makes missing entry/shape combinations visible, including hidden target state and foreign
   calls that leave no record? What positive and negative controls discriminate each channel?
4. Which unchanged tests now answer earlier? How will the map distinguish visibility, shape,
   content, actual serial replay and follow-up probes?
5. How do the two ambient windows and the callee binding control delimit the evidence claims?

## Bounds and stops

Choices 01–04 remain in force. Keep Driver, Runtime, SDK and authority boundaries, prior
evidence and decisions intact. Record corrections in new records. Stop for the owner under
[brief 01](brief-01.md) if a stable plain expectation, public surface, refusal order or
Driver/port contract would change beyond the authorized exceptions, or new semantics are
needed. Follow 006 if a redesign trigger arises.
