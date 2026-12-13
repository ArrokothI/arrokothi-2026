# K2.2b owner choice 03 — review B-02's root-cause options

Recorded 2026-12-12 by the owner's planning session (Claude Code desktop, `claude-opus-5-5`).

## Context

[Review B-02](review-b-02.md) (Claude Code desktop, `claude-opus-5-5`, bounded delta, recorded at
`2530f9ed`) returned **CHANGES REQUIRED** for H2 `9fcafa4cfd44cd96b2d8ee39e1f4c5215dacd9c2`, payload C2
`d05f1b00aa9be360f5b4e199f0e8f02b95774dbd`, with Packet verify run 49015516762 passing at C2.

- K22B-R01-01 to -08 are closed. Production at C2 is correct.
- **K22B-R02-01 (P2).** The withdrawal side of the corrected control order is not pinned: variant
  `late-withdraw` (namespace read and basis after the withdrawal decisions) passes all 219 manifest
  rows and 780 runtime tests. The manifest still declares B, K, C, I and A as the only reentry points.
- This is the packet's second CHANGES REQUIRED in a subsystem already corrected, so 006's
  stop-and-redesign rule fired. The root-cause note offers options (a) to (d).

The mechanism is the one the owner already chose to remove: the Kernel reads trusted host caller
objects live, so a control's own host read is a reentry point. On 2026-12-12 the owner chose to copy
every host input (caller and request) once at entry, enforced by a type and a reentrancy test over every
public entry. That change is planned as a separate small packet after K2.2b integrates and before
K2.3; it has no brief or 007 row yet. This round is the bridge until then.

The planning session recommended option (a). The owner's words, verbatim:

```text
Option (a)
```

## Decisions

1. **Option (a): a test-and-manifest correction**, as [correction brief 03](review-b-02/brief-03.md)
   states it (criteria B03-1 to B03-5). Production code, plans, apply arms, the public surface, identity
   bytes, the design, Layer 3 and 017 stay unchanged. Brief 03's stop conditions apply: if a new row
   fails at C2 unmodified, or a criterion needs a production change, the implementer stops and returns
   to the owner.
2. **No design note and no design check**, under owner choice B-02 decision 3.
3. **Review B-03 is a bounded delta review.** It checks B03-1 to B03-5; that review B-02's variants
   `late-withdraw` and `late-consent` now fail maintained tests; that the C2..C3 diff touches only
   tests, the case manifest, the ablation registry, comments or limit text and `verification-b.json`
   (production byte-identical to C2); that C3..H3 is administrative; and the CI run at C3. What reviews
   B-01 and B-02 passed stays passed.
4. **Roles.** The round-2 implementer session (Codex desktop; recorded in implementation-b-02 as GPT-6,
   assigned as Astra 6.3) continues, keeping its context. Review B-03 is done by review B-02's Claude
   session if it is still available, otherwise a fresh Claude session that has not implemented or
   planned this packet. An optional fact-gathering supplement may precede it; it records its own
   product and model.
5. **Provenance correction for review B-02.** The facts supplement F
   (`29490c22`, `review-b-02/facts.md`) was collected in Antigravity with **Gemini 4**, not Opus 5.5
   High as review B-02 records "per the owner": the owner switched models when Antigravity's Opus quota
   ran out. The reviewer's own reruns (ancestry, C2..H2, the CI run, `controls.mjs` and `identity.mjs`)
   matched F, so the verdict does not change. F is merged into this branch at `74224ded`.
6. **The follow-up packet carries the structural fix.** Its brief will require that the entry copy makes
   `late-withdraw` and `late-consent` inexpressible or killed on every public entry, and that the static
   planner check's gap for required host members is closed there rather than in K2.2b.

## Next

1. The implementer works on `claude/k2.2b` from this record, produces C3 and H3 with
   `implementation-b-03.md`, starts Packet verify at C3 and marks the packet WAITING_FOR_REVIEW.
2. Review B-03 under decision 3.
