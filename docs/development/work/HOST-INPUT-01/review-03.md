# HOST-INPUT-01 · Independent review 03

**CHANGES REQUIRED** for H3 `fe83d42ecc65f9c3d1e5ba1cc005b61f36397527`.
Record `CHANGES_REQUESTED`. All six review-02 edits now fail the intended tests.
The production diff is comments only. I found no production defect or P0.
One existing assertion lost its ability to detect a mutable byte wrapper. Several
current claims also exceed their evidence. **Hold for the owner's 006 decision.**

## Identity and scope

OpenAI Codex desktop, GPT-6, High requested by the owner (no separate effort readout).
Independent review-03 session, 2026-12-14 New York, Darwin arm64. Local shell, full
Git history and GitHub Actions artifact access. No subagents, additional clones,
worktrees, candidate edits or third-party additions. Review branch
`codex/host-input-01-review-03` starts at H3 on `claude/host-input-01`.

| Pin | Commit |
|---|---|
| Release base B | `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` |
| C2 | `49617b6ac59df1e27068969a49dbf1feb5d4c309` |
| Previous H2 | `b0cb06ec0788505a2be07db9223651f1f72c97a4` |
| Review 02 and brief 03 | `7c30be0baa4a1a7dca263e54b57eac18a05e1ad1` |
| Owner choice 06 | `50b394ca6f5ad12cabe237ebbccfd514e2292e8c` |
| Design 03 | `8eca38abdd758232bcff9abaca660a1bf2e7e4a6` |
| C3 | `41c7a3955b8a02f76470aa3e6521e9dda9878bd8` |
| Reviewed H3 | `fe83d42ecc65f9c3d1e5ba1cc005b61f36397527` |

I applied AGENTS, 006, 008 and 012 (unchanged from B), [brief 01](brief-01.md),
[review 02](review-02.md) including its root cause, [brief 03](brief-03.md),
[choice 05](owner-choice-05.md) and the governing [choice 06](owner-choice-06.md).
Decisions 4–5 bound this review to C2..C3, the five corrections, the claims in
[design 03](design-03.md) and [report 03](implementation-03.md), and regressions.
I retained the prior dispositions outside that scope. One ordinary state, no new
state matrix. This is the Kernel's host entry boundary. The Runtime envelope,
SDK wrapper, trust limits and owner choices remain unchanged.

I checked the parent chain and file lists. C2..C3 has 18 files (+1,790/−90).
Report 02 matches H2. The only source hunks are two JSDoc blocks in
`packages/kernel/src/host-input.ts`. All 50 spec preservation checks passed locally. Protected K0 suites,
Kernel manifest and lockfile are unchanged. No removed 64-hex test identities. C3..H3 is exactly
the allowed 007 row and report 03. C2..H3 passes `git diff --check`.

## Evidence

I read the facts via `git show` from `origin/antigravity/host-input-01-review-03-facts`
at `da2e2cbac75411ece7f4f148b73b8a3fd613fb4c`. I independently checked ancestry,
stats, protected paths, source and assertion diffs, test/spec membership, copier
call sites, control names and targets, missing base script, job and artifact identities
and the following results. I used the files and runs directly for the verdict.

**Inspected at C3.** [Packet verify 49360038563](https://github.com/ArrokothI/arrokothi/actions/runs/49360038563)
had workflow head H3. Job 151904290933 succeeded. The raw run gives checkout and
revision C3, Linux x86_64, Node v26.10.0, npm 11.19.1, Python 3.13.18, exit 0.
I matched the ZIP to GitHub's digest and recomputed the extracted file and spec hashes.

| Evidence | SHA-256 |
|---|---|
| Artifact 16804209347 ZIP | `3b23287795dc552ce6c0d49c9853170216b3168245c2c2069e7fe8e36cb4971a` |
| verify.json | `081d15f6b7739c3e658a7ecdd0a4dc6624895c714f9bd1da7653e65d4e8d01ef` |
| [verification.json](verification.json) | `f4b98c645dd0c058d2f8692fe5bd048f39a3e7b610ece70bd74ebbe5f9c3e511` |

24/24 checks passed without reuse. Adoption mapped 1,549 origins. I matched the
322 registered case IDs and 392 mutation IDs to valid kills, including exact
failure sets for all 36 host-input edits. Refusal and cost runs had 358 and 237
kills. The full fault sweep had 104 scenarios, 30,858 runs and no violations.
All four poison modes passed 2,836 tests each with 24,126 windows, 24,179 calls
and zero zone firings. I relied on CI for the full guarded command and unfiltered sweeps.

**Reran at H3.** Node v26.10.0 from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`.
The spec's `host-input-tests` passed 1,058/1,058 and `host-input-map` 5/5.
`npm run typecheck` exited 0. `npm test` passed 5,996/5,996 with no skips, cancellations
or todos. I counted 862 adverse cases over 17 entries and 129 twins, 87 compared
with the plain answer. I separately applied each registry substitution in memory
with Node load hooks and ran the schema file. All 19 claim controls and 17
wrong-channel edits exited 1 with exactly their expected tests.

- [Review 02 probe](review-02/probe.mjs), one process per mode. Control 36/36.
  `driver` failed entry 8, `executionId` and `emissions` entry 7, `owner` entry 16,
  `accounts` and `revisions` the member-tree test. Each failed exactly once.
  `rule` is an observation, exit 0. Both trap counts were zero. All eight members
  installed at version 1. Without `consent` the answer was `unsupported_form` at
  the empty path and version stayed 0. HI-SH-06 and HI-SE-09 failed entry 18's
  refusal and twin tests respectively.
- [Round-03 controls](round-03/controls.mjs). Control 26/26. `actor-order` failed
  6/74 including C07-first-member, `rule-order` failed both order rows, and
  `round1-copier` failed 8/26. The latter two runs exercised the marked reads graph.
- [Review 01 probes](review-01/probe.mjs). Base and head distinguished takeover
  attribution A/B versus A/A, numeric namespaces, character scanning and envelope
  mutation. The shadow hit R2 and R1 with zero type errors. MF-9a stayed clean.
  `window` and `inspect-window` each failed three arms with 48 passing.
  [Shapes](review-01/shapes.mjs) gave 397 matches and zero foreign calls.
- [Poison observation](review-02/poison.mjs) using review 02's count command.
  Takeover 54 inside and 54 outside, rule 0/98 inside, TDZ 0/2 inside.
  I also ran the schema and reads files together under off, count, throw and
  reenter. Each mode passed 62/62 with 4,739 schema windows, zero reads
  windows and zero zone firings. Each poisoned mode had 170 caller firings.
- `node packages/kernel/tests/sweep/fault-child.ts --inventory-only` gave 67/67.
  Filtering out the four scenarios named “refused by the entry copy” before
  `chosen.map(prepare)` in memory gave 63/67 and exactly those four violations.
  The registry's `oracle.disable-exitReached` is a separate oracle check.
- [Base replay](review-03/base.mjs) reproduced all 14 inventory entries using
  B's Kernel blobs. These included withdrawer 7, cancellation with an object
  namespace, an unconstrained inherited-accounts allow, and the unchanged
  odd-string and extra caller-field cases. The two map edits each failed one
  of five tests. `row` misspells C07-ns-create-number and `path` drops the
  changed schema file from the map.

## Findings

Run `node docs/development/work/HOST-INPUT-01/review-03/probe.mjs MODE` from
the repository root, separately for each mode. [The probe](review-03/probe.mjs)
leaves disk sources untouched. `examples` uses the unmodified Kernel. Survival
below refers only to the named tests. Paths under `src/` and `tests/` are relative
to `packages/kernel/`. 002 is the implemented baseline and 017 the limitations register.

### HI-R03-01 · P2 · Broken prior check for frozen byte wrappers

`tests/host-input-schema.test.ts:488–501`, CT-12, HI-1. In `bytes-c2` and `bytes`
remove only the outer freeze at `src/host-input.ts:289`. The inner result stays
frozen. With C2's schema file the tree test fails at line 429, “a copied record is
frozen”. With H3's file the wrapper is mutable and **36/36 pass**. A byte root
used to have a `{ copied: leaf }` subtree. Returning its kind before line 500
skips that assertion. This is a lost working check in the changed test, independent
of the registered controls, all of which still fire. Restore the wrapper freeze
assertion and require the same edit to fail while keeping the kind checks.
Production still freezes the wrapper.

**Deviation 2 passes.** Lines 402–409 expect only refusals. An unexpected success
already failed regardless of its contents and still does. Refusals keep their
full comparison. The positive path checks the tree, record freezes and kinds at
lines 498–519. `tests/host-input-runs.ts:341–349` checks actual payload content in
C02-bytes-owned after overwriting the host buffer. The twins check acceptance and
selected public answers. There was no general equality check of accepted leaf
values here. The regression above comes from the tree rewrite, independently
of the change at C3.

### HI-R03-02 · P1 · Wording only · Old host read rules remain current in comments

`src/envelope.ts:4–6,237–248,282–297` still treats a dispatch getter as allowed,
an inherited field as missing, and caller powers as following the host chain.
`src/coordinator.ts:295–296` and `src/effect-dispatch.ts:302` assign
`controlScopes` and `approveScopes` to `hostMember`. Run `examples` for inherited
approval and see `tests/host-members.test.ts:235` and `tests/dispatch.test.ts:1623–1648`.
Both powers refuse inheritance. Dispatch refuses the getter with zero reads.
The examples at `src/own-array.ts:14–16,54–56`, `src/coordinator.ts:270–271,1482–1490`
and `tests/dispatch.test.ts:722–737` still suggest that getter can install pollution
during the call. Line 1434 of the coordinator says an array owns no bound.
`examples` copies an array's own `bound: 1`.

Also `src/admission.ts:7–9,158–164` attributes host reading to the snapshot
consumer and leaves the Proxy-prototype qualification out of its summary.
Close by distinguishing historical examples, remaining Runtime/configuration
reads and the CT-03/06 entry rules. Keep the current answers.

### HI-R03-03 · P1 · Wording only · Key and refusal claims omit distinctions

002:825–828 and `src/effect-mode.ts:136` use “not plain data” for a key rejected
before the owner fence. In `examples` a Proxy **holder** gets `unknown_effect`,
but a plain holder with a Proxy **field** copies successfully as a marker and
gets `stale_dispatcher` from the same superseded owner. CT-05/07 describe the
distinction. 002:1021–1022 also omits `key` from result paths. A withdrawal with
an accessor yields `host input key.effectId is an accessor`. Say “a key whose
copy refuses”, include the path and link the fence order to C07-stale-proxy-key
and C07-stale-plain-key.

### HI-R03-04 · P1 · Wording only · Rule lists have a different observation

002:1062–1064, `tests/host-input-schema.test.ts:8–10,305,402,430–432`, CT-03/04/07.
Ten rule-list cases use `copy: false` and skip the direct refusal comparison.
In `examples` a Proxy accounts list yields a successful snapshot with a present
null value, then `invalid_list` at the facade. No copier refusal exists to compare.
Dense Proxy-prototype list twins are generated only for actors. In `dense`, denying
such lists in `ruleListOf` changes the valid rule from version 1 to `invalid_list`,
yet the schema and cases files pass 110/110. HI-SE-09 changes the rule holder,
and HI-SH-07 changes scalar handling. Neither changes a dense list. Distinguish
the ten content cases, scope the dense twin claim to actors or exercise both
policy lists, and name a matching control.

### HI-R03-05 · P1 · Wording only · Marker retention and unread fields exceed the witnesses

- CT-05, `tests/host-input-schema.test.ts:429,448–454`. In `marker`, replacing
  a Proxy scalar with `undefined` in `scalarMember` passes 110/110, including
  C07-diagnostic-proxy. Both produce the fallback hold. HI-SH-07 checks a
  shape refusal. Name the marker construction as a structural argument or
  check the marker directly. Keep the specific byte issues in C02 separate
  from the weaker “no shape refusal” assertion on other roots.
- CT-08, 002:1068–1069, `tests/host-input-schema.test.ts:334–337,411`.
  In `descriptor` an early own-descriptor query finds `emissions` **40 times**
  with 36/36 passing. A getter on the envelope and a Proxy on its prototype
  cannot see this query. HI-SE-03/04 do catch `observeOwn`. Restrict the dynamic
  claim to those getter/trap observations and cite the immediate return at
  `src/coordinator.ts:1698–1701` for the current ordering, or count descriptor
  queries on the envelope itself.

### HI-R03-06 · P1 · Wording only · Drift and control coverage are narrower than stated

`src/host-input.ts:881–885`, 002:1070–1075 and `tests/host-input-schema.test.ts:495–501`
claim every member or own key. `hidden` reads and copies one non-enumerable
`request.available.extraNested`. `Reflect.ownKeys` shows four members. All 36
tests pass because `Object.keys` shows three. HI-DR-02 detects an enumerable
addition. State the enumerable string-key bound or compare all own keys.
The parameter-name check compares the schema with the entry table.

002:1074–1075 also says the registry makes each observation false in turn.
Listing the 19 edits shows two Driver calls, no clock, contract or adapter call,
and two of eight envelope members. CT-09 and the test header at lines 12–14
overstate what `Required` enforces. Removing the cancellation method or the
`emissions` key in the compiler host produced TS1360 each time. Removing only
the cancellation counter increment produced no diagnostic. State that type
checking requires presence, and list the actual sample of negative controls.
The current six counters are wired correctly.

### HI-R03-07 · P1 · Wording only · The sweep description changes scope mid-claim

CT-15, 002:445–455 and report 03:60–65,87. The review-02 samples are correct.
“Poison windows are public coordinator calls only” is false for the sweep as
a whole. Run `node packages/kernel/tests/sweep/run-poison-sweep.ts --modes off --files host-input-cases.test.ts,ingress.test.ts --out DIR`
with a fresh directory. The ingress trace includes `new ExecutionCoordinator`,
`index.isTerminal` and `envelope.acceptIdentityText`. See
`tests/sweep/preload.ts:50,87–152`. The cases and schema traces have coordinator
method labels only. The marked reads graph has none. Scope the statement to
these files and distinguish “does not open a window” from “cannot run inside
one”. No sweep extension is needed.

### HI-R03-08 · P2 · Wording only · Missing rows and imprecise control references

The independent search followed the reader and its consumers using `hostMember`,
`observeOwn`, power names, `bound`, `invalid_list`, absence, attribution, byte
ownership, fence order, descriptor and sweep terms across 002, 017, mental-model,
Kernel source and test comments and report 03. It found these further omissions.

- 002:1025–1029 and `mental-model/concepts/values.md:390` include the scalar-only
  channels and absent-request outcome. See C03-remove-scope-proxy,
  C03-inspect-scope-proxy and `tests/ingress.test.ts:962–979`. `examples` returns
  `unknown_destination` for null input. Neither scalar-only entry is in SHAPED.
- 002:348–350,893–895, 017:133 and `src/coordinator.ts:1695–1697,3122,3168`
  claim stable attribution or powers even across later observations. CT-02's
  static handoff covers part of that. Name TK-HOLD-NS, TK-REQ-MUT, OUT-ID-SCOPES,
  OUT-NS-LATE-GETTER, OUT-NS-LATE-CLOCK and ATTR-LATE, and the relevant late-read
  controls. Include C02-bytes-owned for the ownership claim at 002:1001–1002.
- Design 03:57 and report 03:79 say HI-WC-01 through -17. There are 17 by entry
  number, **01–10, 12–14, 16, 18, 21, 22**. Report 03:73 includes MF-1d in a
  range said to fire. It is a clean positive fixture. Report 03:171–174 should
  distinguish the six injected edits from `control` and `rule`. CT-18's
  `base01/run.mjs` was cited as a prior observation in report 02:207. Neither
  `git ls-tree -r --name-only` at B or H3 nor `git log --all -- '*base01*'`
  locates it. Cite a reproducible replay or label the historical observation.

Close by mapping these claims to their actual checks and controls, or stating
their bounds. The inventory itself reconciled. The reference gaps alone would
not block under principle 6.

## Disposition

| Prior finding | Result under choice 06 decision 3 |
|---|---|
| HI-R02-01 | PASS at all three named sites. Entry 18 and C07-diagnostic-proxy agree with the revised wording. Other comments fail the separate consistency search in HI-R03-02. |
| HI-R02-02 | PASS. All three requested edits and HI-SE-02 fail their designated entries. See HI-R03-05 for the additional claim. |
| HI-R02-03 | PASS for both list kinds and both directions of ordinary nested drift. Each list edit drops five cases and fails the tree test. HI-R03-01 and -06 cover separate bounds. |
| HI-R02-04 | PASS for the corrected rule, takeover and reads observations. HI-R03-07 concerns the generalization. |
| HI-R02-05 | PASS. HI-SE-05 changes the owner probe from unknown to stale. The final claim checks the epoch across the run. Only the claim replaces the fence. HI-SE-08 fails the visible-state check. |

| Design 03 | Check and control disposition |
|---|---|
| CT-01 | PASS with the table's conditions. Reflection finds 13+9 entries, 19 with a copy, 17 with a refusal branch. R1/R2/R2b and MF-2/5/9 distinguish an early read, default and shadow. |
| CT-02 | PASS within L-11. R3/R3b/R4/R5 fixtures and brand deletion fire, legal copy and alias stay clean. |
| CT-03 | PASS for the generated refusal answers. HI-SH-01…05 fail 16, 16, 17, 16 and 14 entry tests. Holder variants and list cases differ. See HI-R03-04. |
| CT-04 | FAIL as stated. All-own equality and actor dense twins pass. The rule list counterexample survives. |
| CT-05 | FAIL for marker evidence. Proxy shape rejection is caught in ten twins, the hold and two byte issues are pinned. |
| CT-06 | PASS. The lookup stops at captured members. The all-own twin matches the ordinary version-1 answer. Both opposite edits fail. The separate rule probe observes absolute versions. |
| CT-07 | PASS for actual copy refusals. All 17 wrong-channel edits fail only their own entry. HI-R03-03/04/08 qualify the summaries. |
| CT-08 | FAIL for the unrestricted observation claim. Getter reads of both named fields fail. Descriptor-only reads survive. |
| CT-09 | PASS for current methods and both Driver controls. FAIL for the future counting assertion in HI-R03-06. |
| CT-10 | PASS for declared views, owner and end epoch. Hidden internal counters remain outside the comparison. |
| CT-11 | PASS for generated holder, member and list cases. HI-DR-03 adds a nested field and fails both entry 9 and the tree check. Scalar/target arguments have no independent shape refusal. |
| CT-12 | FAIL for unrestricted member drift and the lost freeze check. Both list edits and all three ordinary nested edits fail the tree test. |
| CT-13 | PASS at the shared reader and rule. C07-first-argument selects caller before request. The two probes distinguish member and own-key order. |
| CT-14 | PASS for R01/R02's marked objects, lengths, indices and chains at depths 0/1/32. The old copier fails eight checks. |
| CT-15 | FAIL for the sweep-wide wording. The positive takeover arm and the stated outside counts reproduce. |
| CT-16 | PASS. The two TDZ results diverge as specified. MF-2 rejects a preceding read. Only the rule snapshot catches in the copier module. L-60 still applies. |
| CT-17 | PASS. Each copy exit has exactly one witness. The four removals fail exit coverage. The oracle matches exact reason and no-call state. |
| CT-18 | PASS by independent replay and map controls. `row` and `path` fail the reference and path checks respectively. See HI-R03-08 for provenance. |
| CT-19 | PASS as limits only. No new guarantee about interceptors, authentication, arbitrary programs, callbacks or the Runtime/wrapper envelope. |

HI-1 production and structural checks **PASS**, with the separate regression
in HI-R03-01. HI-2 **PASS** for choice 05's ordinary-state refusal obligations.
HI-3 **PASS** for the twelve consent and withdrawal arms. HI-4 **PASS** by the
map, base replay and unchanged executable source. HI-5 **PASS** for the bounded
guard, including MF-1e/1b for ABL-B15/B16. HI-6 **FAIL** for the current records.
The added claim-table and regression requirements **FAIL**. No review of other
packets, new state combinations, SDK behavior or isolation is implied.

## Root cause and handoff

This is the third CHANGES REQUIRED. [006 stop and redesign](../../006-development-process.md#stop-and-redesign)
applies. A test can distinguish the chosen edit while collapsing two other
outcomes the claim treats as different. A kind label lost the wrapper's freeze,
a getter counter misses a descriptor and an unchanged hold hides a missing marker.
The refined table pairs several assertions with a representative edit, without
identifying which part of each assertion the edit can falsify. Earlier searches
also missed comments that use the previous reader's vocabulary.

The owner can retain the current implementation and narrow or record wording
limits under decision 5, or retain stronger claims with focused additional
witnesses. The latter adds maintenance cost. The byte-wrapper check actually
regressed, so the wording-only exception cannot dispose of the whole review. Restoring its previous
sensitivity needs no new production semantics. No generic tooling gap is an
independent blocker. [Brief 04](brief-04.md) is held for the owner. No patch,
integration or successor is released. Leave 007 transcription to the owner.

CHANGES REQUIRED
