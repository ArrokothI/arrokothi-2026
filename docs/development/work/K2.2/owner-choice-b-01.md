# K2.2b owner choice 01 — design check B-01, questions Q1 to Q8, and the start of the build

Recorded 2026-12-10 by the owner's planning session (Claude Code desktop, `claude-opus-5-5`).

## Context

[Design check B-01](design-check-b-01.md) (Codex GPT-6, branch `codex/k2.2b-design-check-01` at
`769ecd5e`) returned **APPROVED WITH REQUIRED CHANGES** for [design B-01](design-b-01.md) at
`872950b57acc8cafa354bd04c23e9d8f871f03d0`. Its five findings, DB01-CHK-01 to DB01-CHK-05, are all
P2 and concern the case set, the regression ports and the claims review. It recommended accepting
design questions Q1 to Q8 as proposed, and running no Prompt E (release 02 decision 4).

The planning session confirmed two of the findings against base B
`b251dfeac82863c7dba640b1aa0d8fa955755630`:
- DB01-CHK-01: `packages/kernel/src/outcome.ts` packs exactly four fields per Effect, so adding empty
  placeholders would change every existing Effect-bearing identity.
- DB01-CHK-04: `packages/kernel/tests/effects-dispatch.test.ts` pins K2.1 decision 9, that attempts
  and reports mint no receipt and consume no acceptance position, which the design changes.

The planning session recommended five decisions. The owner's words, verbatim:

```text
Accept all
```

## Decisions

1. **Q1 to Q8 are answered as design check B-01 recommends.**
   - **Q1, option A.** Action-dispatch ownership is defined in the Admission entry of
     `concepts/actions.md`: one owner per dispatch domain, an epoch that only an explicit takeover
     advances, and no record or send under a superseded epoch. The `OPEN(unassigned)` dispatcher
     marker is removed. An `OPEN(implementation)` marker covers the domain and representation, and 002
     records this binding's choice. The Runtime writer fence stays independent.
   - **Q2.** `account` and `resourceVersion` become optional Effect members, under decision 2's
     encoding rule for DB01-CHK-01. Their values are stored and forwarded exactly; the operation schema
     and its digest still cover `input` only.
   - **Q3.** One policy contract per binding. A rule naming another contract is refused when added. The
     policy contract stays distinct from the operation-contract digest that consent binds.
   - **Q4.** K2.2a's second contract check is dropped, with DB01-CHK-04's ports.
   - **Q5.** The first consent decision for an (Effect, contract) pair is final, and a later contrary
     decision returns the original. Withdrawal is permanent for that Effect; reconsidering needs a new
     action. `authority.md` states this consequence. One approver, no expiry.
   - **Q6.** Internal `approveScopes`; withdrawal uses the cancel power; policy administration and
     dispatch claims are host entries; `test-admission.ts` is renamed `effect-mode.ts`; a stale
     `admission` configuration is refused.
   - **Q7.** The L-46, L-48 and L-49 changes and six new 017 entries of design §5 are approved in
     scope, with DB01-CHK-05's wording. Each new entry carries the normal rationale, trigger, owner and
     source-decision fields. L-47, L-50, L-51 and L-52 stay in effect.
   - **Q8.** No Prompt E.
2. **DB01-CHK-01 to DB01-CHK-05 are required build changes.** The build makes each required change
   those findings state. The implementation report maps each finding to the tests and text that close
   it, and the independent review verifies them. In particular:
   - **The identity rule (DB01-CHK-01).** An Outcome with no `account` or `resourceVersion` on any
     Effect packs byte-identically to base B. The build states its chosen absence-preserving encoding in
     002 and the report, keeps the old branch structurally, and pins baseline identities. No K0,
     K0-candidate, K1 or K2.1 identity fixture changes.
   - **The old-test map (DB01-CHK-04).** The report gives each changed or retired K2.1 and K2.2a test
     its new case or the retired mechanism it covered.
3. **K2.1 decision 9 is amended.** An admission takes exactly one acceptance position and one
   admission receipt, ordered after the Outcome and any consent decision, and before later input.
   Adapter reports and duplicate attempts still take none, and K2.2a's validation refusal keeps no
   receipt and no position (L-49). Every other part of K2.1's decisions is unchanged.
4. **No addendum and no second design check.** The approved design is design B-01 at `872950b5` with
   this record and design check B-01's required changes.
   - **The case list first.** The build's first commit is the committed case manifest. Each row states
     its setup, control requests, expected answers and state changes before its runner is written
     (DB01-CHK-03).
   - **If the build finds more.** If the build finds that a decision here cannot be implemented as
     stated, it stops and returns to the owner rather than redesigning.
5. **The build starts.** `claude/k2.2b` now contains design check B-01 and this record. The implementer
   builds there to produce C and H, with the report and the verification spec, starts CI and marks the
   packet WAITING_FOR_REVIEW. GPT-6 then does the full independent review bound to H.
