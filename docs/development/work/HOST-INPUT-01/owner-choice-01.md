# HOST-INPUT-01 owner choice 01 — ill-typed caller values

Recorded 2026-12-13 by the owner's planning session (Claude Code desktop, `claude-opus-5-5`).

## Context

[Design 01](design-01.md) (`742287e1`) §7.1 asks one owner question: what happens to a plain-data caller
whose member has the wrong type, for example `{ namespace: {}, scopes: ["a"] }`. The design recommended
(a), a Kernel marker replacing the object; (b) keeps the reference; (c) refuses at entry.

The planning session recommended (c), for three reasons it checked in the base:

- **A latent authority confusion.** `mayReachScope` (`packages/kernel/src/identity.ts:209-215`) indexes
  `caller.scopes` without checking that it is a list. A caller with `scopes: "admin"` is scanned by
  character, so it reaches an Execution whose scope is `"a"`, `"d"`, `"m"`, `"i"` or `"n"`. Design 01 §7.3
  keeps this as a routine, pre-existing behavior; (a) keeps it too.
- **Silent garbage attribution.** Under (a) a consent, withdrawal or history record holds a marker
  instead of an attribution.
- **Inconsistency today.** `createExecution` and `submitInput` throw a `TypeError` from `packIdentity` for a
  non-text namespace; the other entries store the object by reference.

Against (c): it adds refusals for plain data, which brief 01's stop condition guards. Every such value is
one the public `AuthenticatedCaller` and `Approver` types already forbid, and no SDK path produces one.

The owner's words, verbatim:

```text
Yes, option (c)
```

## Decisions

1. **Option (c).** The entry copy also checks the declared types of caller and approver members:
   - `namespace` must be a string;
   - `scopes` must be a list, and `controlScopes`, `cancelScopes` and `approveScopes`, when present, must
     be lists. A list is a plain array (HI-2) whose elements are all strings.

   Any other value is refused through the same channel, at the same precedence and with the same
   non-disclosure as a forbidden shape (design 01 §2.4), naming the member path and `not a string` or
   `not a list of strings`. No getter or trap runs, and nothing is recorded.
2. **Only types are checked.** The copy does not apply identity-text or other content validation to these
   members, so every plain, well-typed caller is answered as today. Request members keep their existing
   content validators.
3. **HI-4's allowed changes are extended** to these ill-typed caller and approver values. Each changed
   observation is listed in the old→new test map, including `createExecution` and `submitInput`
   answering `malformed_value` where they threw a `TypeError`, and a string `scopes` no longer matching by
   character.
4. **017 records nothing** for the by-character scan or the stored host object: (c) removes both.
5. **No new design note.** The implementer amends design 01 §§2.3, 2.4, 4, 6 and 7 for this answer in the
   same commit series as the build, or before the design check if that session is still open. The design
   check reads design 01 with this record.
