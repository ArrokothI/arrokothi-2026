Correct the same released packet HOST-INPUT-01 on `claude/host-input-01`.
Base `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78`, reviewed H3 `fe83d42ecc65f9c3d1e5ba1cc005b61f36397527`.
[Review 03](review-03.md) is in the same commit as this brief on `codex/host-input-01-review-03`.
Findings HI-R03-01 through -08. No owner supplements.
**Hold for the owner's 006 stop-and-redesign decision.** No correction is authorized by this brief.
Read the brief first. After that decision apply 006, 008 and 012, answer the questions
in the next design note, and get a design check if the owner selects redesign.
Keep choice 05's bounds. Preserve prior records and use a fresh C/H. No successor release.

# Brief 04 · HOST-INPUT-01

## Goal and suspected cause

Preserve the previous frozen-copy check and make each remaining claim say
exactly what can be distinguished. One passing comparison can conceal a change
to another property of the same value. Comments that still name the old reader
can contradict the current contract even when the central summary is correct.

## Questions and closing evidence

| Finding | Question | Required result subject to the owner's decision |
|---|---|---|
| HI-R03-01 | Which nodes stopped being checked when bytes became a leaf? | The mutable outer wrapper fails again. The list-kind, member, refusal and plain-operand assertions still work. |
| HI-R03-02/03 | Which comments and key descriptions still imply the former behavior? | Reconcile powers, options, rules, paths and the owner fence with the observed answers. |
| HI-R03-04/05 | What is observed at copy time, content validation and envelope access? | Distinguish actor and policy lists, marker retention, and descriptor reads from getter calls. State or check each bound. |
| HI-R03-06 | Which keys and which effects does each control cover? | State the actual key domain, method-presence check and negative controls, or add distinguishing observations. |
| HI-R03-07 | Which calls open a window in which file? | Keep review 02's measured split. Make the sweep description agree with ingress and the marked reads graph. |
| HI-R03-08 | Which claims lack a row, precise control ID or replay? | Map the remaining claims or record the owner's limits. Preserve the original evidence. |

Start with [the probes](review-03/probe.mjs) and [base replay](review-03/base.mjs)
and retain the cases as reproducible evidence. Keep the entire maintained corpus,
all 36 host-input edits, prior probes and both sweeps. Re-audit within the owner's
chosen bounds. Ask before any accepted behavior change. Brief 01's stops apply.
