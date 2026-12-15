# HOST-INPUT-01 owner choice 03 — the adoption corpus during the build

Recorded 2026-12-13 by the implementing session (Claude Code desktop, `claude-opus-5-5`), transcribing the
owner's answers to four build questions, given in that session.

## Context

The packet converts tests that used accessors, inherited members or Proxies at a host entry (design 01 §4,
owner choice 02). The TOOLS-02 adoption corpus pins archived-origin members by span. When their spans
change, those members leave `unread`, and the corpus rules for witnesses, complete origins and limited
origins then apply. The full corpus can run only in a pristine checkout, but the shared checkout holds
`.env` and other sessions' worktrees, and the build instruction allows no extra clones.

## The owner's answers, verbatim as selected

```text
1. Regeneration: "Temporary worktree (Recommended)"
2. V-ENV readings for the two converted leaves of complete origins: "You write readings (Recommended)"
3. Fault sweep: "Keep subset at 37 (Recommended)"
4. Limit list: "Record owner choice 03 (Recommended)"
```

## Decisions

1. **One temporary `git worktree`** of each candidate in the session scratchpad is the pristine checkout for
   `regenerate --write` and `corpus`. It shares the repository's objects (not a clone) and is removed after
   use.
2. **Two member targets with per-entry readings.** Recovery-ambient's "counting inherited accessors"
   (`artifact-9252c2392294fb63ec0df4ed`) and review 11's "no read, no exception"
   (`artifact-1a82f8f5670f7437573c1084`) are members of complete origins whose leaves were converted. Each
   gets a member target (`authorized_replacement` under owner choice 02), linked from its origin's closure,
   and a `not_held` V-ENV reading at its leaf, written by the implementer. The independent reviewer judges
   the readings.
3. **The fault-sweep pin stays.** The maintained subset excludes the four entry-copy refusal scenarios, which
   run in the complete sweep, so `fault-sweep.test.ts`'s pinned test stays byte-identical to the base.
4. **Two further limited members.** Origin `artifact-73555fe668cc180905b1e49a`, transferred under TOOLS-01
   owner choice 04, gains the two members this packet's conversions leave refused without a credited target.
   They are listed in [limited-members.json](owner-choice-03/limited-members.json), which the origin cites
   under `added`, as K1.1-correction-03 owner choices 01 and 02 and BINDING-01 design 01 did. They stay with
   TOOLS-02's revalidation. This grants no new evidence or credit.
