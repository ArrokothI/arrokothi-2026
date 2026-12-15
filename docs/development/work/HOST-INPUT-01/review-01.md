# HOST-INPUT-01 · Independent review 01

**CHANGES REQUIRED** for `0b37bb91125172d659d2cea1666ff09bd390acac`. Record
`CHANGES_REQUESTED` for this packet. The inherited-policy fix works, but the ordinary rule path
still queries each supplied descriptor twice. Two published guarantees exceed the implementation,
and the required first-answer tests and behavior map are incomplete. No P0 found.

## Identity and evidence boundary

Independent reviewer, OpenAI Codex desktop, GPT-6, Extra High requested by the owner
(no separate runtime effort readout). Separate review-01 session on 2026-12-13, New York,
Darwin arm64. No subagents. I had the local Git history and source, shell and GitHub run artifact.
I worked directly from H on `codex/host-input-01-review-01`. No clone, extra checkout or
candidate edits. Review code uses built-ins and the repository's own fixtures. No third-party
material or dependencies added.

| Role | Revision |
|---|---|
| Release base B | `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` |
| Branch start | `f662187251528b944d83465a19fa4dcc144a79ac` |
| Payload C | `a80e11e07d3104df63967dba79a6bdb71dd8a70f` |
| Reviewed H on `claude/host-input-01` | `0b37bb91125172d659d2cea1666ff09bd390acac` |

I checked ancestry B → start → C → H, H's sole parent C, and the cumulative diff
(80 files, +11,012/−10,321, `git diff --check` clean). C..H contains only 007 and
[implementation 01](implementation-01.md). Policy baseline is AGENTS, 006, 008, 012 and
017 at H, [release](release-01.md) and [brief](brief-01.md) at B, the [design check](design-check-01.md),
[design §8](design-01.md) at `68e4593d71d9b66200f6386d3ea9735eca92c291`
and [01](owner-choice-01.md), [02](owner-choice-02.md), [03](owner-choice-03.md) and
[04](owner-choice-04.md) at H. The four decisions stand. No owner supplements or prior
review findings for this packet.

I read the other model's facts by `git show` at
`origin/antigravity/host-input-01-review-01-facts`, commit
`8afc2a1625df82132424bd6cf95bc2a640f72dcd`, path
`docs/development/work/HOST-INPUT-01/review-01/facts.md`. I independently reran the ancestry,
file/stat and manifest comparisons, local tests below, old/new leaf comparison, C1 membership
and adoption diff classification. I checked sweep observations and mutant results against the
raw CI artifact. I did not rely on the other session's local run, counts or conclusions alone.

### Verification

I checked [Packet verify 49167596047](https://github.com/ArrokothI/arrokothi/actions/runs/49167596047)
against [the spec](verification.json). Workflow head H, checked-out revision and head C in
`run.txt` and payload C in `verify.json`, exit 0. Linux x86_64, Node v26.10.0, npm 11.19.1,
Python 3.13.18. I verified the artifact and four internal file hashes.

| Evidence | SHA-256 |
|---|---|
| Artifact 16705960817 ZIP | `6a7fc1502b52d6e58ce75574801c87824cf035d9ea7a5120548943496d9febdc` |
| `verify.json` | `555bbd3ff92c7c33417242243dfb708dea7196ba39870e57cfd149aa87b5ad72` |
| `docs/development/work/HOST-INPUT-01/verification.json` | `e60d9736bbbb7224de5d455ee8d61995b579c6c3eda63d929a8af3faed98ff17` |

- **Inspected at C.** All 23 checks and the area gate passed without reuse. This includes
  777 tooling, 496 host-input, 861 K2.2b and 5,929 repository tests, adoption, censuses, dimensions,
  race search and both sweeps. I joined the registered and value-cost case and mutation IDs to
  the checked-in registries. All 356 registered kills across 320 cases and 237 value-cost kills
  across 18 cases match. The refusal run reports 358 kills. I used CI for the full spec,
  corpus validation, sweeps and registry runs. I did not rerun those locally. The spec excludes
  live-provider and large-memory-timing profiles. I did not run either.
- **Reran at H** with `$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin` first
  on PATH. `npm run typecheck` passed. `npm test` passed all 5,929 with zero skips,
  cancellations or todos. `node --test docs/development/work/HOST-INPUT-01/host-input-map.test.ts`
  passed 3/3. I also ran the two realm probes and both K2.2 controls below.
- **Beyond the corpus.** From the repository root set
  `R=docs/development/work/HOST-INPUT-01/review-01`. Run `node "$R/shapes.mjs"` and
  `node "$R/probe.mjs" MODE` in separate processes for `base`, `head`, `count`,
  `channel`, `guard`, `window` and `inspect-window`. [The probe](review-01/probe.mjs)
  loads B's Kernel sources via Git with the unchanged effects kit or instruments H in memory.
  Both window mutants intentionally exit 1. The other modes print observations, including
  surviving mutants. [The shape search](review-01/shapes.mjs) asserts exact answers.

## Findings

### HI-R01-01 · P1 · One snapshot still reads each rule descriptor twice

HI-1, HI01-CHK-03, design `8.2 and 8.11. `packages/kernel/src/host-input.ts:727` queries the
descriptor in the own-key pass and discards it. Lines 732–747 call `ruleMember` or `ruleList`
(687, 707), which go back through `lookup` at 250. In `count` an ordinary eight-field
attenuation rule is accepted at version 1 with **two** queries apiece for ruleId, contract,
scope, kind, operation, accounts, revisions and consent. The counter wraps the intrinsic
used by the copier, with no Proxy or accessor on the rule. Lines 306 and 697 also fetch
`list.length` on each loop test. Two accounts cost three reads and one caller scope costs
two. The caller reader promised a single own-descriptor capture of length.

The duplication is inside the copy. I found no resulting ordinary getter call, late read
or corrupted decision. The earlier K2.2b split between checking keys and reading values
survived the move to the facade. Close by retaining one observation per member including
presence and one length per list. Keep own-key error priority, declared lookup order,
inheritance rejection, the rule catch and list content precedence. Add discriminating counts
for both lists and the actor path, including absent and competing invalid fields.

### HI-R01-02 · P1 · Two admission bounds omit independent request depth

HI-6, HI01-CHK-10. `docs/development/002-implemented-kernel-baseline.md:939–942,957`
defines S only for the caller and omits P from consent and withdrawal. In `count` keep
the actor and state fixed and wrap an empty key or request in 0 and 32 empty prototypes.
Both calls answer `unknown_destination`. Withdrawal makes 2 → 66 descriptor queries,
consent 4 → 132. Each omitted member independently walks the chain at
`packages/kernel/src/host-input.ts:250–267`. None of the terms in those two formulas grows.

Include request/key copy work in both formulas, by adding P or defining S to include all
those arguments. Check every admission entry against the same depth family and align
017 L-58's cross-reference. This concerns the stated work bound only.

### HI-R01-03 · P1 · The documented refusal set is broader than the reader

HI-6, HI01-CHK-01/07/10. See `docs/development/002-implemented-kernel-baseline.md:843–844,991–1008`,
`docs/development/017-known-limitations.md:83,134`, `mental-model/concepts/values.md:387`
and `packages/kernel/src/{identity.ts:34,host-input.ts:9}`. In `head` the all-own caller
over a counting Proxy prototype successfully inspects the Execution. A Proxy diagnostic on
a valid report enters the hold. Both run zero traps. The candidate itself pins these results
in `packages/kernel/tests/host-input-cases.json:146,384`. An own descriptor ends the walk.
Dense lists never walk prototypes. A Proxy on the path of a missing declared field is
refused. A scalar marker or byte issue can instead reach its existing content decision.
The strict text/list type rule is for actors.

Keep §8.2 and the observed answers. Qualify the current records and comments by position,
shadowing and reached prototypes. Distinguish copied `DispatchOptions` from retained
`CoordinatorOptions`. Qualify L-60's statement that a throwing query escapes every entry
with the rule catch at `host-input.ts:750`, as 002 already does. Validate against the above
twins, a missing-field Proxy chain, C02 byte rows and the rule exception path.

### HI-R01-04 · P1 · The claimed per-entry refusal coverage is absent

HI-2, HI01-CHK-07. [Implementation 01](implementation-01.md) line 88 claims C07 covers each entry's
first answer. `packages/kernel/tests/host-input-entries.test.ts:20–50` checks reflection.
`host-input-cases.test.ts:13` runs the fixed manifest. In `host-input-runs.ts:573–617` the
visible, hidden, missing and powerless Proxy variants exercise recovery. There is no such
forbidden caller test for `inspectEffects`. In `channel` I changed only
`packages/kernel/src/effect-mode.ts:130` to return `unknown_destination` on a failed copy.
The accessor caller gets the wrong class and **all 71 manifest tests still pass**.
This is a targeted survival result, not a claim about all repository tests.

The missing checks matter beyond that example. `measured` at `host-input-runs.ts:131–150`
samples the injected counter and `admission-runs.ts:254–265` samples the primary Execution,
policy, epoch and pending work. It cannot see an early Runtime envelope read, a clock or port
call, or a silent change to a different hidden target's counters. A plain envelope alone in
`sweep/fault-scenarios.ts:389` cannot witness observation. The policy rows at
`admission-cases.json:1225–1246` exercise holes and accessor elements on accounts but only
the Proxy on revisions.

Close with the promised §3 and §8.7 matrix over applicable entries, record positions including
nested holders and lists, eligible twins, adverse visibility/powers, stale owner and simultaneous
faults. Pin the complete answer, ordering, counters for forbidden calls, views and internal
positions of affected targets, pending work and the following acceptance. Include both rule
lists, an observable Outcome envelope and the `inspectEffects` mutant. Correct the coverage
statement in the next report. My independent 397 checks support the current behavior but use
one open fixture and cannot stand in for those maintained tests.

### HI-R01-05 · P2 · The required behavior map misses observable changes

HI-4, HI01-CHK-07/09, choice 01 decision 3. `packages/kernel/tests/host-input-map.json:326–329`
groups 70 cases under one new-file description and even places inherited accounts there
(also 002:1029–1030). That case is in `admission-cases.json:1197`. Compare `base` and
`head` with namespace 8. Both create and input go from thrown `TypeError` to
`malformed_value` at `caller.namespace`, position 0, null ID. String scopes `"admin"`
go from reaching scope `"a"` to refusal. None of those three deltas is in the map.
C07 tests creation and the string case but misses the corresponding input call. The
map guard checks paths and pre-existing manifest IDs, so 3/3 does not settle this.

There is also a silent loss of discrimination at `packages/kernel/tests/activation-identity.test.ts:268–290`.
The unchanged hidden/missing equality still passes for three host controls when both sides
now fail shape validation. It no longer exercises visibility before bad identity content.
Design §4 promised the plain twin. Keep the Runtime arm, add the plain lone-surrogate
controls with exact hidden/missing answers, and separately assert the getter refusals.

Close with an explicit before/after inventory of all choice 01 changes and matching tests,
including optional undefined powers, unused powers and the input case. Label CS-NS precisely
at map lines 73, 817–824 and 847. `admission-runs.ts:1410–1435` never invokes
`nestedControl` on H. Its `attempt` and `next` observe the unchanged fixture after refusal.
There is no replay of inner then outer. Refusal alone is allowed by §4.

### HI-R01-06 · P3 · Review 11 preserves inspection but shortens the measured interval

Choice 03 decision 2, HI01-CHK-09. `packages/kernel/tests/review-11-probes.test.ts:13–15,69–80`
installs after the plain report returns. The [original probe](../K1.2-correction-01/review-11/probe-read-runtime.mjs)
lines 8–12 installed from the report getter and counted through inspection. A read immediately
after the report copy at `packages/kernel/src/coordinator.ts:2303` escapes all three review-11
arms in `window`. Recovery-ambient detects it (throw, reenter and counting residue). Moving
the read to inspection in `inspect-window` fails exactly the three review-11 arms.
Each run gave 48 passes and 3 intentional failures.

I accept the `not_held` reading for the **inspection** claim at
`tests/fixtures/packet-tools/adoption.json:254612,270288`. That is the site of the original
[review's mutant](../K1.2-correction-01/review-11.md). The full windows differ.
For full equivalence install before the plain report through inspection, or explicitly
split and cross-reference the intervals and keep both controls. This narrower witness adds
no production blocker under 006 principle 6.

### HI-R01-07 · P3 · The guard matches a copier's spelling

HI-5, HI01-CHK-04. `packages/kernel/tests/zone-analysis.ts:2506,2514` compares
`expression.text`. In `guard` the final edit shadows `copyTargetEntry` inside
`inspect` with a hoisted function, calls the genuine imported copier under an alias,
then reads `a.namespace`. Type errors 0, entry-rule reports 0. The parameter is
resolved by symbol, the callee is not. The design check at line 181 requested both.

Resolve the call to the expected export in both searches and keep the shadowing control
with a legal alias twin. This is an evidence-tool limitation under 017 L-11 and 006
principle 6. H's real call sites bind to the genuine functions. I found no such read in H.

## Independent coverage and disposition

| Criterion | Result | Evidence |
|---|---|---|
| HI-1 | FAIL | Entry and handoff structure holds. Repeated observation in HI-R01-01 violates the copy contract. |
| HI-2 | FAIL | Ordinary refusal behavior held in my search. Required per-entry tests and the claimed coverage fail HI-R01-04. |
| HI-3 | PASS | Twelve expected rows at `0a970cc8` precede the runners at `e080ed64`. Both operations accept frozen, mutable and constructor fields with app-a attribution. Getter, Proxy and inherited namespace refuse with zero reads and unchanged state. |
| HI-4 | FAIL | No unauthorized stable plain-data change found. The required comparison evidence is incomplete per HI-R01-05. |
| HI-5 | PASS | Genuine host references end at the copy in H. The required late-read fixtures fire. The additional binding escape in HI-R01-07 limits the guard. |
| HI-6 | FAIL | HI-R01-02 and HI-R01-03. The deferred handle and callback boundaries are recorded. |

| HI01-CHK | Result | Independent judgment |
|---|---|---|
| 01 | PASS | Proxy before record gates, own shadowing, ambient stops, hole and setter paths hold within §8.2. L-60 reproduced below. Documentation scope fails 10. |
| 02 | PASS | Reviewed initialInput function/null and available array/object gates, omitted, own undefined and malformed roots, byte ownership after mutation and deferred validation order. |
| 03 | FAIL | Inheritance fixed, descriptor counts fail. Rule codes and scalar remove/inspect channels survive, including lone-surrogate RangeError. |
| 04 | FAIL | Brands and all named must-fail fixtures discriminate. Only the requested actual copier binding check fails, nonblocking HI-R01-07. |
| 05 | PASS | Entry instant, history, grants and repeated attribution checked below. |
| 06 | PASS | Eager binding facade preserves actual arrays, descriptors, prototypes and callable roles. Checked raw core versus conversion for byte failures and Proxy holders. Outcome remains lazy. |
| 07 | FAIL | HI-R01-04 and HI-R01-05. Correct sampled answers do not close every channel. |
| 08 | PASS | Declared refusal, seven negative controls, four full CI scenarios and facade channels checked. |
| 09 | FAIL | Map omissions and comparator in HI-R01-05. Reviewed remapped guards, witnesses and pollution timing. |
| 10 | FAIL | Record scope and cost terms in HI-R01-02/03. |

### Search and retained behavior

- I traced 13 coordinator and nine facade entries, separating three without host input,
  two scalar-only policy paths and 17 shape-bearing entries. The shape search varied the first
  field of each top-level host record, object/array/callable/revoked Proxies, getters, setters,
  inherited data/getters and Proxy ancestors behind another prototype. Actor lists included
  Proxy arrays, accessor elements, holes over getters and array-like objects. All 397 answers
  matched, with zero injected calls and stable serialized views, timers, policy, pending work,
  deliveries and contract/adapter counts. This bounded search did not enumerate every nested
  field or cross every shape with every authorization state.
- In `head`, a context global over a Proxy sandbox reports `isProxy === false`. One descriptor
  query ran two traps. A successful inspect ran eight. This supports L-60's cooperative-host
  bound. For a module namespace with an uninitialized export the descriptor query and inspect
  threw ReferenceError, while rule addition contained it as unsupported_form at the empty path.
  I did not test native addons. L-59 assigns a verifiable handle to remote transport
  authentication. L-61 identifies clock, Driver, contract and adapter reentry. L-53 correctly
  describes the local policy ledger. I checked values, authority, execution-cycle, sources and
  roadmap against the host/Runtime split. No claim here of ambient isolation.
- B installed inherited `accounts: ["other"]` as an allow with `accounts: null` at version 1.
  H answers `unsupported_form` at accounts, version 0 and no rules. This confirms the accepted
  K2.2b defect and the authorized correction. The own-key error precedes invalid kind, and
  invalid list content keeps its existing place.
- I compared 1,368 serialized observations per revision on fresh fixtures across create, input,
  dispatch, takeover, recovery, report, timer, consent, withdrawal, attempt and rule addition.
  One position at a time, including nested initialInput and available fields, 24 values per
  position including absent-value markers, null, text, lone surrogate, numeric edge cases,
  arrays, duplicate entries, objects, bytes, malformed bytes, function, bigint and symbol.
  Answers or throws, Execution and Effect views, policy and delivery/invocation counts matched.
  JSON comparison does not establish reference identity or distinguish every JS primitive.
- In `base`/`head`, after the hold, `isSafeToReplace` changes A to B and rewrites both request
  coordinates. B records A/B, H records A/A. Both deliver epochs 1 then 2 with a new grant.
  Clearing scopes in the Runtime executionId getter changes failure at B to success at H.
  TK-HOLD-NS, TK-REQ-MUT, OUT-ID-SCOPES, both late getter/clock history cases and ATTR-LATE
  also passed, including receipt and retained attribution checks. These are authorized entry-time
  differences under choice 02 decision 4. I found no post-copy use through callbacks.
- The brandless twins typecheck only as expected with the brand present. Removing the brand
  makes all 32 expected-error directives unused (TS2578). MF-1a/b/c/e and MF-6 hit R1,
  MF-1d stays clean, MF-2 hits R2, MF-3 and 3b hit R3 and R3b independently of type errors,
  MF-4 and 7 hit R4, MF-5 hits R2b and MF-8 hits R5. ABL-B15/B16's old attribution moves
  now read frozen values with no intervening foreign call. MF-1e/1b catch real host reads.
- I compared the mapped test changes, including visibility, byte consumers, large-identity
  diagnostics, pollution setup, full scans and timing. Admission goes 240 → 248 with eight
  PG additions, 15 K and eight CS-NS conversions and two ablation dispositions. WD-LATE,
  CI-PRESENCE, AD-RETIRED and RV-PAIR remain. Running
  `node docs/development/work/K2.2/review-b-02/controls.mjs schedules` from the root gave
  12 malformed answers, zero inner calls, 232 rows and zero mismatches. The B-01 control
  exits 1 at `review-b-01/controls.mjs:50` because `assert.ok(inner)` now sees no nested
  call. That historical assertion is intentionally incompatible with the refusal.

### Evidence changes

- **Recovery-ambient.** I accept the other `not_held` reading, adoption line 254557.
  `packages/kernel/tests/recovery-ambient.test.ts:182–200,359–382` installs residue before
  the operation through the entire post-copy decision and commit, restores before a separate
  inspection and tests the refused getter separately. Outcome-end retains Runtime installation.
  The `window` result confirms sensitivity. Review 11 covers the other interval as detailed above.
- **Choice 04.** I joined the exact `RC-ELEMENT-READ` edits to their CI kills, excluding
  the similarly named TWICE edit. The failing leaf counts were creation 5, ingress 5,
  outcome-hostile 1, value-diagnostic-work 16, value-refusal-cost 9, values 14. This retains
  six independent kills for that edit. Dispatch retains two other edits and supplies no
  dispatch-specific kill for this one. I ran `node tests/tooling/realm-probe.mjs` separately
  with `realm.kernel-lexical-creation.control` and `realm.kernel-lexical-creation.hop`.
  Both comparisons passed, fired false/true. Same lexical JSON shadow after core load, stable
  global and create/conflict/replay observations. The trigger is now immediately before
  creation, so it does not test the old mid-call getter timing.
- **Choice 03 sweep.** At `packages/kernel/tests/sweep/fault-child.ts:442` the exclusions
  apply only to a selected subset. The pinned 37-case test stays. I checked all four named
  PASS records in C's unfiltered `kernel-sweeps` output, beyond the original 100. The
  submitOutcome, takeover, recovery and report copy refusals cover 5, 53, 56 and 64 injected
  operations respectively, throws with no-call state and clean completion. Total 104 scenarios,
  29,724 runs, zero violations. Negative controls distinguish wrong position, class,
  reason, ID, recording, subsequent position and another refusal. Poison sweep also passed.
- **Adoption.** The +2,603/−9,330 diff is **not all regeneration**. I compared parsed top-level
  sections parent by parent. Only `72311b35` and `42fb1a4e` change exclusively `preserved`.
  The same 1,272 members remain, 23 preserved, with 21 unread → refused. At `1866455b`
  origins, targets and families change. The diff includes renamed pointers and 810 removed
  report pointers (six no-longer-reached scenario/class pairs × 135), plus re-anchored families.
  `63603f22` changes targets and holds. `d6c95fea` changes origins, counterexamples, targets
  and holds, including closure links, two new counterexamples and the converted member
  witnesses. `242f09fb` and `7ae2d623` edit only target anchors. `13afae09` changes only
  the transfer for the two limited members. I found no change of origin status among 1,549
  origins (269 complete, 1,280 triaged). Targets 74 → 76, holds 1,215 → 1,226,
  `not_held` 12 → 14, unread 1,202 → 1,211, one superseded. CI reports
  `mappings_complete` and 18 target readings. These are maintenance and scope changes,
  not additional proof of blanket equivalence. I did not individually re-adjudicate every
  historical triage rationale.

The blocking items are HI-R01-01 through HI-R01-05. The extra window and binding controls
are nonblocking under 006 principle 6. This is the first correction. The stop-and-redesign
threshold has not fired. Use [brief 02](brief-02.md) on the same packet. No integration,
successor release or edits to 007 by this review.

CHANGES REQUIRED
