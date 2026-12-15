# Design 03 — HOST-INPUT-01, round 3 (review 02): the claim table

Written 2026-12-14 by the implementer (Claude Code desktop, `claude-opus-5-5`, XHigh, Ultracode off) on
`claude/host-input-01` at `50b394ca6f5ad12cabe237ebbccfd514e2292e8c`, before any round-3 change. It
applies [owner choice 06](owner-choice-06.md), which governs and narrows [brief 03](brief-03.md):
route (b), a refined finishable claim, with no redesign, design check or split. [Review 02](review-02.md)
gives the findings, and [owner choice 05](owner-choice-05.md) the scope: one ordinary state and no cross
product. `src/` is `packages/kernel/src/` and `tests/` is `packages/kernel/tests/`. Line numbers are at
`50b394ca`.

**What does not change.** Production behavior. No stable plain-data answer, public member or type,
refusal, refusal order, receipt, ID, or Driver or port contract changes. Round 3 changes tests, a
registry case, records and code comments only. If closing a row needs more, it stops for the owner.

## 1. The search

The defect in rounds 1 and 2 was wording: records claimed more than the tests observe. These searches
found the claims the table covers:

1. Packet-anchored claims:
   `grep -rnE -i "HOST-INPUT|host input|host-input|entry copy|copied at entry|host entr"` over
   `docs/development/002-implemented-kernel-baseline.md`, `docs/development/017-known-limitations.md`,
   `mental-model/`, the comments of `src/*.ts`, and this packet's designs and reports.
   Each paragraph found was then read for refusal, "zero", "every", "no host code", "nothing" and
   "runs nothing" wording.
2. Drift and coverage wording: `grep -nE -i "drift|both ways|either way|poison"` over the same files and
   the headers of `tests/host-input-*.test.ts`.
3. The current status text: the 007 entry, `grep -n "HOST-INPUT-01" docs/development/007-work-packets.md`.

Hits: 002 (the summary at 176–178, ambient reads 437–441, `attemptEffect` 821–824, rules 843–847, the
copy cost 940–946, and "Host inputs" 981–1062); 017 L-09, L-11, L-58, L-59, L-60 and L-61; in
`mental-model/`, `concepts/values.md` 222–224 and 387, `mechanisms/execution-cycle.md` 89,
`sources.md` 71 and `roadmap.md` 126; the comments of `host-input.ts` (1–29, 770–775 and 877–883),
`identity.ts` (32–41 and 228–232), `coordinator.ts` (1685, 1695–1697, 3122, 3168 and 3225–3226) and
`effect-mode.ts` (125–126, 132); the headers of the schema and reads tests; report 02; and 007 line 485.
`sources.md` and `roadmap.md` only say that a host request is copied at entry, which row CT-01 covers.

## 2. The claim table

Each row is a claim as it will stand after round 3. "Check" is the maintained test, row or observation
that checks it. "Control" is an edit that makes the check fail if the claim were false:
- **Registered** means a mutant of the new registry case `host-input.claim-controls` in
  `tests/fixtures/packet-tools/mutations.json`. CI runs it, and it must fail exactly its listed tests.
- **Probe** means a mode of [round-03/controls.mjs](round-03/controls.mjs) or of review 02's
  [probe](review-02/probe.mjs). It is run and its result recorded, but it is not registered, because the
  cases and reads tests cannot run from a registry copy: the first imports the operation-contract package
  and the second loads its own Kernel instance.

| ID | Claim | Stated in | Check | Control |
|---|---|---|---|---|
| CT-01 | Each public entry, 13 of the coordinator and 9 of the facade, passes each host parameter once to its copier as its first statement and returns the copier's refusal as its second. | 002:983–985; `host-input.ts`:5–6; `effect-mode.ts`:125–126; `coordinator.ts`:1695–1697; `sources.md`:71; `roadmap.md`:126 | `host-input-guard.test.ts` (R1, R2, R2b over the entry table); `host-input-entries.test.ts` (the table against the runtime surface, by reflection) | The guard test's must-fail fixtures MF-1a to MF-9; MF-9, a local shadow, fires R2 |
| CT-02 | Private code reads only the copies. A copied type carries a brand that only `host-input.ts` can claim. | 002:986–987, 1036–1048; `coordinator.ts`:3122, 3168; `identity.ts`:228–232 | The guard test (R3, R3b, R4, R5) and its brand-deletion twins in `types/host-input-copies.ts` | The must-fail fixtures; deleting the brand admits each twin. Bounded to the declared entries and types (017 L-11) |
| CT-03 | Refused, by position, with no getter, setter or trap run: a Proxy where a holder or list is declared (revoked, callable or over an array included); an own accessor, a setter alone included; a declared member carried only by inheritance; a Proxy prototype that a lookup reaches, that is, when a declared member is not owned; a hole in a caller or approver list; for an actor, a non-string `namespace` or a non-list where a list is declared. | 002:176–178, 993–1003; 017 L-09; `host-input.ts`:8–11; `identity.ts`:32–36; `values.md`:222–224 (round 3 aligns it), 387 | `host-input-schema.test.ts`, test "every schema position refuses each forbidden shape first, in its channel" of each of the 17 shape-bearing entries | Registered HI-SH-01 to HI-SH-05 (each removes one refusal from the shared reader; 14 to 17 entry tests fail) |
| CT-04 | Accepted at the same positions: a holder that owns every declared member over a Proxy prototype, and a dense list over one. Each is answered exactly as the plain input, with no trap run. | 002:1005–1006, 1010; 017 L-09; `values.md`:387; `identity.ts`:35–36; `host-input.ts`:308–310 | The schema test's twins, each compared with the plain input's answer on a fresh state (round 3); `C01-caller-proxy-prototype-all-own`, `C01-dense-proxy-prototype-list` | Registered HI-SE-09 (an all-own rule over a Proxy prototype is refused); HI-SH-07 |
| CT-05 | A Proxy at a scalar position becomes a marker and reaches that member's existing content decision. A valid report whose diagnostic is a Proxy enters its hold, with no trap run. A Proxy at a byte root is a byte issue in that root's existing place. | 002:177–178, 1007–1009; `host-input.ts`:11–12; `values.md`:387; `values.md`:222–224 (round 3 aligns it) | Twins "a Proxy at a scalar/bytes position" (the copier accepts; the entry does not refuse a shape); `C07-diagnostic-proxy`; `C02-payload-proxy`, `C02-authority-proxy` | Registered HI-SH-07 (a scalar Proxy refused: 10 twin tests fail) |
| CT-06 | The policy-rule snapshot reads own data members of a non-Proxy object. A declared member carried only by inheritance is `unsupported_form` at the member. A Proxy prototype is `unsupported_form` at `""` only when a declared member the rule does not own, optional ones included, is looked up there. A rule that owns all eight members is read whatever its prototype: the review-02 pair installs at version 1, and the same rule without `consent` is refused at version 0, with no trap run. | 002:843–847 (round 3 aligns it); `host-input.ts`:770–775 (round 3 aligns it) | Entry 18's generated cases ("rule.consent: missing, over a Proxy prototype" and the other seven members); its twin "rule: every member own, over a Proxy prototype", answered as the plain input, at version 1 | Registered HI-SH-06 (refusal side) and HI-SE-09 (acceptance side) |
| CT-07 | A copy refusal is answered completely in the entry's existing channel: `malformed_value` with the copier's reason, position 0 and no Execution ID; `visibleExecutions` a `TypeError`; `fireTimer` its malformed-key answer; `attemptEffect` `unknown_effect`; `addPolicyRule` the snapshot's code and path. The copier's own refusal names the path and shape. | 002:1012–1019; `host-input.ts`:5–11; `effect-mode.ts`:125–126, 132 | Each generated case compares the whole answer and the copier's own refusal | Registered HI-WC-01 to HI-WC-17 (`host-input.wrong-channel`) |
| CT-08 | A refusal runs no getter, setter or trap of its input. The submit's refused caller copy leaves every member of the Outcome envelope unread, the optional `emissions` and `effects` included. | 002:177, 1010; `host-input.ts`:10–11; `identity.ts`:36; `coordinator.ts`:1685, 1695–1697; `values.md`:224, 387 | The schema test's `hostCalls` (every getter, setter and Proxy trap of the input counts); entry 7 gets an envelope whose every member, from a list typechecked against `OutcomeEnvelope`, is a getter over a Proxy prototype (round 3) | Registered HI-SE-03 and HI-SE-04 (review 02 modes `executionId` and `emissions`) |
| CT-09 | A refusal calls no method of the Driver (`deliver`, `isSafeToReplace`, `requestCancellation`), the clock, the operation-contract port or the adapter. | 002:1054–1055 (round 3 aligns it); the schema test's header | The schema test counts each method of each fake; each fake is checked against `Required<...>` of its interface, so a method added to a contract fails the typecheck until it is counted (round 3) | Registered HI-SE-01 (review 02 mode `driver`) and HI-SE-02 |
| CT-10 | A refusal records nothing. Observed: the views of both Executions, the visible list, the pending timers, both Executions' Effects, the pending Effects and both scopes' policy are unchanged, and the claimed dispatch owner is still the current one. After the cases, the next claim takes the epoch after the world's own. | 002:821–824 (round 3 aligns it), 1012; `host-input.ts`:11 | The schema test's view comparison after each case, the owner probe in the views, and the final claim (round 3) | Registered HI-SE-05 (review 02 mode `owner`) and HI-SE-08 (a refusal creates an Execution) |
| CT-11 | Every shape-bearing entry is tested at every position its copier's schema declares, nested ones included. A position added to a schema is generated without editing the test. | 002:1011, 1054; the schema test's header; `host-input.ts`:877–883 | The schema test's entry list (`ENTRY_TABLE` rows with a copier and a refusal), `casesOf`; `host-input-entries.test.ts` | Registered HI-DR-03 (a schema-only nested member fails entry 9's refusal test) |
| CT-12 | The schema binding rejects these drifts, for the full plain input: a parameter name or order that differs from the entry table; a member, at any depth, that the copy has and the schema lacks or the reverse; a position whose kind (scalar, list, byte root or nested record) differs between the schema and the copy. It does not compare optional against required actor lists, a record's gate, or member order. | `host-input.ts`:877–883 (round 3 aligns it); the schema test's header; report 02 deviation 1 (corrected in report 03) | The two `copy schemas:` tests; the member-tree test compares each leaf's kind, judged from the copy alone (round 3) | Registered HI-SE-06 and HI-SE-07 (review 02 modes `accounts` and `revisions`); HI-DR-01 to HI-DR-03 (review 02's facts edits) |
| CT-13 | The first violation wins by position: members in declaration order, arguments left to right, rule errors in own-key order. Observed at the shared reader and for the rule; not per entry (owner choice 05 decision 2). | 002:988–989, 993 (round 3 aligns it) | `C07-first-member`, `C07-first-argument`; `R01-rule-accessor-before-unknown`, `R01-rule-unknown-before-accessor` | Probe `actor-order` (`C07-first-member` fails) and `rule-order` (both rule order rows fail) |
| CT-14 | The copy's cost: one descriptor query per declared member of each holder reached and per prototype walked for a member that is not owned; one `length` and one query per element of each list; for a rule, one per own key. S and P name it. | 002:940–946; 017 L-58 | `host-input-reads.test.ts`, rows `R01-*` and `R02-*` at depths 0, 1 and 32 | Probe `round1-copier` (round 1's copier: 8 of 26 fail) |
| CT-15 | The poison sweep's windows are calls of the coordinator's public methods. Copies made inside them run under poison. The Effect facade's entries and the tests' direct copier calls run outside every window. The reads test has no windows. | 002:445–452 (round 3 adds the scope); report 02 deviation 5 (corrected in report 03) | Review 02's [poison observation](review-02/poison.mjs) with its command: takeover copies 54 inside and 54 outside, rule copies 0 of 98 inside, the TDZ case 0 of 2; the sweep's window count for the reads file | The takeover arm's 54 inside show that the observation is live; no sweep change (owner choice 06 decision 3) |
| CT-16 | A descriptor query that throws escapes every entry except `addPolicyRule` before any state is read; the snapshot alone answers `unsupported_form` at `""`. | 002:1022–1027 (round 3 aligns it); `host-input.ts`:22–25; 017 L-60 | `R2-inspect-tdz` (`inspect` throws the `ReferenceError`), `R2-rule-tdz` (contained). Other entries: by R2, the copy is the first statement, outside any `try`, and only `copyRuleEntry` has a `try` | R2's must-fail fixtures (a statement before the copy). The per-entry throw is not observed beyond `inspect`: 017 L-60 already holds that whether anything was recorded is not guaranteed |
| CT-17 | Each of the four swept controls' copy-refusal exits is covered by a fault-sweep scenario declared `copyRefused` with its exact reason. | 002:1052–1053 | The fault sweep's exit inventory (67/67) and its `copyRefused` classification | Removing a scenario fails `CHECKS.exitReached` |
| CT-18 | The `choice01` inventory lists each observable change of owner choice 01 with its base answer and the row or test that pins it; every changed test is mapped. | 002:1057–1060 | `host-input-map.test.ts`; `base01/run.mjs` at B | The map test fails a misspelt row and an unmapped changed path |
| CT-19 | Limits stated, not claimed: interceptor-backed objects and exceptional descriptor queries (L-60); callbacks and ports that run host code during an operation (L-61); the Outcome envelope and the SDK wrapper (L-09); caller identity (L-59); bounded syntactic guards (L-11). | 017 | Not observed: each is a limit | — |

**Not a claim of this packet.** 007's entry (line 485) summarizes the release scope as "refuses accessors,
inherited members and Proxies". That is the owner's release text, and it is broader than CT-03 to CT-05:
a Proxy at a scalar or byte position is not refused. The implementer does not edit it. Report 03 lists it
for the owner.

## 3. Brief 03's questions

**HI-R02-01, the summaries.** 002:843–845 gains the lookup condition and the all-own case (CT-06), and
`host-input.ts`:770–775 says the same. `values.md`:222–224 states the four refused shapes and the scalar
exception (CT-03, CT-05). 002:176–178 adds the reached Proxy prototype, and 002:821–822 drops "read",
since the copy reads descriptors. The answers do not change. Both pairs stay observed: the rule pair by
entry 18's case and its twin, which round 3 compares with the plain answer, and the diagnostic hold by
`C07-diagnostic-proxy`.

**HI-R02-02, callbacks and the envelope.** The schema test wraps each Driver method, the clock, the port
and the adapter in a counter. Each fake is checked against `Required<...>` of its interface, so a contract
that gains a method fails the typecheck until the method is counted. The envelope's getters come from a
member list checked against `OutcomeEnvelope`, `emissions` included. Review 02's `driver`, `executionId`
and `emissions` modes then fail entry 8 and entry 7 (HI-SE-01, -03, -04), and a cancellation request on
a refused cancellation fails entry 13 (HI-SE-02). Member lookups on the Driver and ports are not counted,
only calls.

**HI-R02-03, list positions.** The member-tree test labels each schema leaf with its kind and judges each
copied value's kind from the copy alone: a frozen array is a list, `{ copied }` a byte root, a primitive or
a marker a scalar. The rule sample stays one fixed value per member name, so it does not follow the
schema's kind. Review 02's `accounts` and `revisions` modes fail it (HI-SE-06, -07), and the facts edits
stay controls (HI-DR-01 to -03). CT-12 states what is rejected.

**HI-R02-04, poison scope.** Report 03 corrects report 02's sentence to CT-15, and 002's ambient-reads
paragraph names the windows' scope. The sweep is unchanged.

**HI-R02-05, the owner.** The views gain the claimed owner's currency: an attempt with it and a key that
names no Effect answers `unknown_effect` while it is current, and `stale_dispatcher` once superseded. That
attempt records nothing. After the cases, one claim must take the world's epoch plus one. Review 02's
`owner` mode fails entry 16 (HI-SE-05). An epoch move that kept the same owner object would be seen only
by the final claim, not per case. Only `#claimDispatch` writes the fence, replacing both.

## 4. Evidence that fixes the target

At H2's schema test, review 02's `driver`, `emissions`, `owner`, `accounts` and `revisions` modes pass
it, and `executionId` already fails entry 7 (review 02). With the planned changes, run in memory, each of
the 19 registered mutants fails exactly its listed tests. At H2's schema test, HI-SE-01, -02 and -04 to
-07 survive, and HI-SE-03, -08 and -09 already fail. The second commit
records these expected observations: the registry case and its coverage family, before the test changes.

## 5. Order of commits

1. This design.
2. The expected observations: `host-input.claim-controls` (19 mutants with their expected tests) and its
   coverage family, and the controls probe.
3. The schema test.
4. The records: 002, `values.md`, the comments of `host-input.ts` and the schema test's header, and the
   map entry.
5. The case's register entry, the regenerated adoption table, the verification spec. That makes C3.
6. Report 03 and the 007 row: H3.

**Cost.** One more registry case of 19 mutants, each run against the schema test alone, which takes
about a second. The schema test adds one fresh state and one plain call per entry, and one facade attempt
per view comparison. Under the poison sweep the facade attempt opens no window; the fresh states and plain
calls add about 70 windows to the schema file's 4,676.
