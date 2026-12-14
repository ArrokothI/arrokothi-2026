# Design 02 — HOST-INPUT-01, round 2 (review 01)

Written 2026-12-13 by the implementer (Claude Code desktop, `claude-opus-5-5`, High) on
`claude/host-input-01` at `eba5ab922788d5d84472d08a8c438ca0a4a7f27d`, before any round-2 code. It answers
the five questions of [brief 02](brief-02.md) under [owner choice 05](owner-choice-05.md), which replaces
brief 02's HI-R01-04 and HI-R01-06 rows. [Design 01](design-01.md) as amended and owner choices 01–04
stand. No design check runs (choice 05, decision 5). `src/` is `packages/kernel/src/` and `tests/` is
`packages/kernel/tests/`.

**What does not change.** No stable plain-data answer, public member or type, refusal, refusal order,
receipt, ID, Driver or port contract changes. Round 2 changes one reader inside the policy-rule copy
(§1), the length read of two list readers (§1), the callee check of R1/R2 (§5), records (§2, §3) and
tests. If a step needs more, it stops for the owner.

## 1. One observation for both error orders (HI-R01-01)

`copyRuleEntry` keeps its two passes and their order:
1. The own-key pass over `Reflect.ownKeys` gives today's first errors in own-key order: a non-string key
   (`unsupported_form` at `""`), an accessor (`accessor_member`), an unknown member (`unknown_member`).
2. The declared pass, in declaration order, refuses an inherited member at that member and a Proxy
   prototype at `""`.

`readPolicyRule` then answers the content codes as before.

The change: the own-key pass keeps each descriptor it queries, in a list parallel to the key list. The
declared pass reads that captured descriptor for an own member. For a member not among the own keys it
walks the prototype chain from the holder's prototype. The holder is not asked again, because
`Reflect.ownKeys` of a non-Proxy object already settled that it does not own the member. No host code
runs between the two passes, so every answer is the one a second query would have given; only the
number of queries changes.

**Lists.** `listOf` (caller and approver lists) and `ruleListOf` (rule lists) read `length` once,
through the list's own `length` descriptor, before the loop. They no longer read it at every loop test.

**Counts after the change.** A supplied rule costs one `ownKeys` and one descriptor query per own key.
Each absent declared member adds one query per prototype it walks. Each list adds one `length`
descriptor and one descriptor per element. The actor path already queries each holder once per declared
member; that is pinned too.

**Test.** `tests/host-input-reads.test.ts` replaces `Object.getOwnPropertyDescriptor` and
`Reflect.ownKeys` with counting wrappers, then imports the Kernel. The counts come from the intrinsics the
copier captures at load, not from its spelling. The test is its own process under `node --test`, and no
registry case runs it. It counts only queries on objects the test marks and pins:
- the eight-field rule: each own member once, `ownKeys` once;
- both rule lists and the caller lists: one `length` each, then each element once;
- an absent member, and the existing mixed-error precedence rows with their exact counts.

## 2. Bounds and refusals from what is read (HI-R01-02, HI-R01-03)

**Bounds.** The copy cost of one argument is the number of descriptor queries the copier makes:
- every declared member of each holder it reaches, plus one query per prototype walked for an absent
  member;
- one `length` and one query per element of each list;
- for a rule, K own keys.

002 names this cost S for the caller or approver and P for every other copied argument: a key, a
request or a rule. Every admission entry gains the term for each argument it copies:
- `decideConsent` and `withdrawEffect` gain P, because their requests and keys were missing it;
- `attemptEffect` and `addPolicyRule` keep P;
- `inspectEffects` keeps S;
- `removePolicyRule` and `inspectPolicy` copy scalars, at constant cost.

017 L-58 cites the same definition.

`host-input-reads.test.ts` runs the depth probes at a fixed state and caller, at depths 0, 1 and 32:
- each copied request or key with every member absent: withdrawal and attempt keys, the consent request,
  the rule;
- the caller with its optional lists absent.

Each count must equal the formula exactly. Review 01's numbers are among the expectations: withdrawal
2 → 66 and consent 4 → 132.

**Refusals.** The records state the refusal by position, as the reader works:
- A Proxy is refused where a holder or list is declared.
- At a scalar position a Proxy becomes a marker and reaches today's content decision. At a byte root
  it is a byte issue in that root's existing place.
- A Proxy prototype is refused only when a lookup reaches it, that is when a declared member is not
  owned. An all-own holder over a Proxy prototype is accepted, and so is a dense list over one.
- The text and list type rules (owner choice 01) are the caller's and approver's.
- A throwing descriptor query escapes every entry except `addPolicyRule`, whose catch answers
  `unsupported_form` at `""`.
- `DispatchOptions` is copied. `CoordinatorOptions` keeps DEC-8.

The records to change: 002 (copy, refused shapes, what is not copied, the bounds), 017 L-09, L-58 and
L-60, `mental-model/concepts/values.md`, the comments in `src/identity.ts` and `src/host-input.ts`.

Each qualifier has an executable twin, generated in §3 or a row of `host-input-cases.json` committed
before its runner:
- the all-own holder over a counting Proxy prototype;
- the Proxy diagnostic on a valid report;
- a missing field over a Proxy chain;
- a Proxy at a scalar position and at a byte root;
- the dense list over a Proxy prototype;
- the rule-catch path, with a module namespace whose binding is still uninitialized.

## 3. Making missing combinations visible (HI-R01-04, owner choice 05 decision 2)

**The schema.** `src/host-input.ts` exports `COPY_SCHEMAS`: for each copier, its parameters in order
and, for each parameter, what the copier reads. A parameter is one of:
- an actor: members with kinds text, list and optional list;
- a positional target;
- a holder: its gate, and members with kinds scalar, bytes or a nested record with its own gate and
  members;
- a rule: members, with `accounts` and `revisions` as lists.

The copiers stay as they are. Their order, paths and the zone inventory's reasoned sites are behavior,
and two earlier packets' ablations anchor inside `actorFields`. The schema is bound to the copiers two
ways:
1. **Member tree.** For each copier, the copy of a full plain input built from its schema must have
   exactly the schema's member tree: result keys, actor members, request members, nested records. A
   member added to a copier fails this until it is declared.
2. **Refusal.** Every declared position must be refused at exactly its path. A declared position the
   copier does not read fails.

The table rows with a copier and the schema's keys must also be the same set, in both directions.

**The generated test.** `tests/host-input-schema.test.ts` has one test per entry with shaped input,
which is every entry whose channel is not `none`. It walks the entry's schema, nested positions
included. At each holder, member, list and nested record it supplies each forbidden shape inside the
full plain input:
- holders and lists: an object, a function, an array and a revoked Proxy;
- members: an own getter, a setter alone, inherited data, an inherited getter, and a Proxy prototype
  under the holder with that member missing;
- lists: a hole over an inherited getter, an accessor element, and, for actors, a non-list and a
  non-string;
- rule lists: answered in `readPolicyRule`'s codes.

Each case pins:
- **The complete first answer in the entry's channel.** For example the full `malformed_value` record
  with reason, path, position 0 and a null Execution ID, the `TypeError`, the timer answer,
  `unknown_effect` or the rule code and path.
- **The copier's own `{path, shape}`.** This covers `fireTimer` and `attemptEffect`, whose answers carry
  no path.
- **Zero forbidden calls.** Every trap, getter and setter the test builds counts and throws. Clock,
  Driver, port and adapter calls are counted.
- **Unchanged state.** The full views of the target and of a hidden second Execution in another scope,
  every Execution's view, the pending Effects and timers, both scopes' policy, and the Driver, port and
  adapter records.

Lookup precedence between two faulty fields is tested once at the shared reader, with the rows that
exist. Crossing shapes with visibility, powers, a stale owner or simultaneous faults is out of scope
(choice 05).

The named gaps are covered:
- `inspectEffects` is a generated entry.
- Both rule lists are generated positions.
- `submitOutcome` gets an observable envelope, in which every member is a counting getter over a
  counting Proxy prototype; the caller refusal must leave all of it unread.

**Twins.** For each entry the full plain input must not be a copy refusal. The §2 twins are generated
per position: a Proxy at a scalar or byte position, and an all-own holder over a Proxy prototype. Each
must run zero traps and not be a copy refusal. Each twin runs on a fresh fixture.

**Wrong-channel mutants.** There is one per entry with a refusal channel, 17 in all. Each changes only
that entry's refusal answer:
- `malformed_value` → `unknown_destination` for the 13 result entries;
- the `TypeError` → an empty list for `visibleExecutions`;
- another timer answer;
- another attempt answer;
- a fixed `unsupported_form` at `""` for `addPolicyRule`.

They are registered in `tests/fixtures/packet-tools/mutations.json` as one target-set case over the
schema test. Each names its entry's leaf as the expected target. The case's run set matches released
claims, so it gets an `unread` register entry in `adoption.json`, as K1.4-candidate's new cases did.
The case's files avoid the operation-contract package, which an evidence copy cannot resolve.

## 4. Tests that answer earlier, and the map (HI-R01-05)

**Inventory.** `host-input-map.json` gains `choice01`: one entry per observable change of owner choice
01 and design 01 §8.3. Each entry has the base observation, the observation now, and the maintained
test or manifest row that pins it. It covers:
- a non-string `namespace` on create and on input, which threw `TypeError` and is now `malformed_value`
  at `caller.namespace`, position 0;
- string `scopes` (`"admin"` reaching `"a"`), now refused;
- missing `scopes`, and non-string elements;
- an own `undefined` optional list, and an unused power (a list present on an entry that does not use
  it);
- `approveScopes`;
- the inherited `accounts` rule (K2.2b).

The input-call namespace case has no test today. It gets a manifest row, committed first. The PG-SHAPE
inherited-`accounts` row moves out of the shared new-file description into its own entry, and 002's
paragraph says where it lives.

**Kinds.** The map's grammar separates:
- `visibility`: an unchanged test whose two sides now fail shape validation, so it no longer compares
  visibility;
- `shape`: refused at entry;
- `content`: a byte or identity issue at its existing place;
- `serial twin`, reserved for rows that run the nested call and then the outer one;
- `follow-up probe`: `attempt=` and `next=` observe the unchanged fixture after a refusal.

The CS-NS rows and their runners do not replay, so they are relabelled `refusal row + follow-up probe`.

**Map guard.** `host-input-map.test.ts` also checks each entry's named evidence. Each named manifest row
exists in its manifest. Each named test title occurs in its file. Each `choice01` entry names at least
one of them.

**Hidden identity.** In `activation-identity.test.ts` the takeover, recover and protocol arms of
"identity classification follows scope and control power" now use a plain request. Its `activationId`
is the lone surrogate `"\ud800"`, and the hidden and missing answers are asserted exactly and as equal.
A separate assertion pins the getter's refusal: the copy refusal at `request.activationId`, zero reads.
The Runtime (outcome) arm is unchanged.

## 5. What the windows and the binding check cover (HI-R01-06, HI-R01-07)

**HI-R01-06 (not required, choice 05 decision 4).** `review-11-probes.test.ts` is unchanged. The
report states the two intervals:
- The review-11 arms install their residue after the plain report returns, and count through
  inspection. The adoption register's `not_held` reading covers that inspection claim, which review 01
  accepted.
- `recovery-ambient.test.ts` installs before the operation, through the post-copy decision and commit,
  and restores before a separate inspection.

The read immediately after the report copy, review 01's `window` mutant, escapes the review-11 arms and
is caught by recovery-ambient. Its `inspect-window` mutant fails exactly the three review-11 arms. Both
stay in [the review probe](review-01/probe.mjs); they are not converted.

**HI-R01-07 (required if small, choice 05 decision 3).** It is symbol resolution only, so it is in
scope. In `checkEntryCopies` both searches, R2's first-statement check and R1's locator, accept a call
only when the callee resolves to the row's copier exported by `src/host-input.ts`. For an import alias
the TypeScript checker resolves through `getAliasedSymbol`. `host-input-fixtures.ts` gains:
- MF-9, review 01's local shadow of `copyTargetEntry` in `inspect`, reported by R2 and R1 and by no
  other rule;
- MF-9a, the legal alias twin: the copier imported under another name and called first, reported by no
  rule.

The guard stays a bounded syntactic check (017 L-11).

## 6. Order of work

1. This note.
2. The expected observations: new `host-input-cases.json` rows (the input namespace case, the §2 twins)
   and the expected counts of `host-input-reads` written as data.
3. Code: §1 and the HI-R01-07 callee check.
4. Tests: the schema export and test, the reads test, the activation-identity arms, the fixtures, the
   map and its guard.
5. The mutant case and its register entry.
6. Records.
7. `verification.json` (new test files in `host-input-tests`, and design 02 preserved), then C2.
8. H2 = C2 plus `implementation-02.md` and the 007 row.
