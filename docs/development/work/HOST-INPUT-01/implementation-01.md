# Implementation report — HOST-INPUT-01, round 1

## Identity

- **Packet:** HOST-INPUT-01, copy every host input once at entry (HI-1 to HI-6). Governing records:
  - [release 01](release-01.md) and [brief 01](brief-01.md);
  - [design 01](design-01.md), amended at `68e4593d71d9b66200f6386d3ea9735eca92c291`;
  - [owner choice 01](owner-choice-01.md), option (c): ill-typed caller and approver values are refused;
  - [design check 01](design-check-01.md) (GPT-6), HI01-CHK-01 to -10;
  - [owner choice 02](owner-choice-02.md): all ten findings required, the 017 limit, the K2.2b
    rule-inheritance fix in this packet, and the stop rule.

  Process: [006](../../006-development-process.md), [008](../../008-implementation-report.md),
  [017](../../017-known-limitations.md).
- **Prerequisite:** K2.2b, accepted and integrated (PR #83, receipt PR #84). The release merged in base B.
- **Implementer:**
  - Product: the Claude Code desktop app on the owner's Mac (Darwin arm64).
  - Model: Claude Opus 5.5 (`claude-opus-5-5`), effort XHigh, Ultracode off (owner choice 02).
  - Session: `337901e9-6722-46e4-abc6-86f4d007c8a8`, 2026-12-13, continued across context compaction.
    No subagents.
  - Tools: Node v26.10.0 from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, Python 3, git.
  - This session wrote design 01 and its amendment. It is not the design checker or the reviewer.
- **Branch:** `claude/host-input-01`. Base B `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78`; the branch starts
  from owner choice 02 at `f662187251528b944d83465a19fa4dcc144a79ac`. Payload C is
  `a80e11e07d3104df63967dba79a6bdb71dd8a70f`, built from these commits:
  1. `68e4593d`: the design amendment, before any code (order of work 1).
  2. `0a970cc8`: the expected observations, before their runners (order of work 2).
  3. `e26a292f`: `host-input.ts`, the branded copy types, the wiring and the HI-5 guards.
  4. `e080ed64`: the runners, the CS-NS and PG-SHAPE rows, and the disposition of ABL-B15/B16.
  5. `1866455b`: the records, the fault oracle, the test map, registry upkeep and the verification spec.
  6. `63603f22`: the holds register, recomputed at C (deviation 5).
  7. `72311b35`: a first regeneration of the preserved table, which `corpus` refused (deviation 6).
  8. `d6c95fea` and `c1973114`: owner choice 03's fault-sweep pin, member targets and readings (deviation 8).
  9. `42fb1a4e`: the preserved table, regenerated at `c1973114` (deviation 6).
 10. `242f09fb` and `7ae2d623`: two target anchors rewritten as single statements, as `corpus` requires
     (deviation 8).
 11. `13afae09`: [owner choice 03](owner-choice-03.md) and its limit list (deviation 8).
 12. `5904d1a5`: the first H, at C `13afae09`. [Packet verify run 49151685433](https://github.com/ArrokothI/arrokothi/actions/runs/49151685433) failed three checks there
     (deviation 9). The later commits sit on it, so C carries this report's first version, which H revises.
 13. `d52cc423`: registry and tool-test upkeep for that run (deviation 9).
 14. `fce427d5` and `a80e11e0`: [owner choice 04](owner-choice-04.md) and its first decision (deviation 9).
- **Candidate H:** the commit that contains this report. C..H changes exactly the spec's administrative
  allowlist: this report and the 007 row.
- **Push:** C and H are pushed once the owner approves. H's SHA and the CI run ID go in the external
  handoff. The first push carried C `13afae09` and H `5904d1a5`.

## Design amendments (`68e4593d`, design 01 §8)

| § | Amendment | Finding |
|---|---|---|
| 8.1 | Every entry's first statement is the copier call and its second is the refusal return. Each entry keeps its own refusal channel. | CHK-04, -08, -09 |
| 8.2 | The plain-data reader asks the holder whether it is a Proxy before any gate. It refuses a Proxy prototype at the holder, accessors (setters included), inherited declared members, list holes and Proxy lists. Byte roots are copied once and parsed where they were. There is no `try`: a throwing descriptor query escapes before any state read. The no-host-code claim is bounded by 017 L-60. | CHK-01, -02 |
| 8.3 | Owner choice 01 (c): `namespace` must be a string, and the power lists must be non-Proxy arrays of own string data. | owner choice 01, CHK-07 |
| 8.4 | Static rules R1–R5 (with R2b and R3b) over an entry table that reflection checks. Must-fail fixtures MF-1a to MF-7, a brand-removal mutant with brandless type twins, and ABL-B15/B16 retired as equivalent to R1 fixtures. | CHK-04 |
| 8.5 | The entry instant: nothing a callback does can change the outer call's copied fields. | CHK-05 |
| 8.6 | The binding facade converts eagerly and keeps real types and roles. | CHK-06 |
| 8.7 | First answer and no recording, choice (c) included. | CHK-07 |
| 8.8 | The fault oracle gets a declared copy refusal, four scenarios, negative controls, and facade decisions. | CHK-08 |
| 8.9 | An old→new test map; remapped anchors; plain counterparts. | CHK-09 |
| 8.10 | 002, 017 and Layer-3 changes; work bounds S and P. | CHK-10 |
| 8.11 | The policy-rule snapshot at the facade; scalar copies for `removePolicyRule` and `inspectPolicy`. | CHK-03 |

## Changes (B..C)

| Group | Files |
|---|---|
| **The entry copy.** Each of the 22 entries (13 `ExecutionCoordinator` methods, 9 facade members) copies each host parameter first and returns the copier's refusal second. The copies are frozen and branded; private code takes only copied types. Callers, approvers, requests, reports, options, timer keys, effect keys and rule snapshots are covered. | `packages/kernel/src/{host-input,host-marker,coordinator,outcome,envelope,state,effect-mode,effect-dispatch,admission}.ts` |
| **Refusals.** Result entries answer `malformed_value` with `host input <path> <shape>; the Kernel accepts plain data only`, position 0 and no Execution. Every entry keeps its existing channel: `visibleExecutions` TypeError, `fireTimer` `malformed timer key`, `attemptEffect` `unknown_effect`, `addPolicyRule` `{accepted:false, code, path}`. | as above |
| **Static rules (HI-5).** `checkEntryCopies` covers R1–R5, R2b and R3b, with the entry table, the handoffs and the must-fail fixtures MF-1a to MF-8. Type twins carry the brand mutant. | `packages/kernel/tests/{zone-analysis,host-input-entries,host-input-fixtures,host-input-guard.test,host-input-entries.test}.ts`, `packages/kernel/types/host-input-copies.ts` |
| **Expected observations (committed before their runners).** `host-input-cases.json` has 70 rows: HI-3's twelve shapes, and the counterexamples C01, C02, C03, C05 (TK-/OUT-/ATTR-) and C07. `admission-cases.json` has 248 rows: 8 new `PG-SHAPE` rows, 15 K rows and 8 CS-NS rows as refusals, and ABL-B15/B16 retired. | `packages/kernel/tests/{host-input-cases.json,host-input-cases.test.ts,host-input-runs.ts,admission-cases.json,admission-runs.ts,admission-family.ts,admission-ablation.test.ts}` |
| **Fault oracle (CHK-08).** A declared `copyRefused` expectation with seven negative controls. Four scenarios cover each swept control's copy exit, so the sweep has 104 scenarios. Report faults now throw before the copy. The stale "the key could not be read" classes are removed. Oracle controls `test_count` goes from 390 to 373. | `packages/kernel/tests/sweep/{fault-oracle,fault-scenarios}.ts`, `packages/kernel/tests/{fault-oracle,contract-oracle,fault-sweep}.test.ts`, `tests/fixtures/packet-tools/oracle-controls.json` |
| **Converted tests (HI-4 exceptions).** Each test that used an accessor, an inherited member or a Proxy at a host entry becomes a refusal row plus a plain or serial twin that keeps its oracle. | listed in the map |
| **Registry upkeep.** 14 registered and 2 value-cost mutants are re-anchored and the adoption pointers updated (deviations 5 and 9). The evidence copies, the complete source inventory, three tool tests and the realm creation probe follow the packet's moves (deviation 9). | `tests/fixtures/packet-tools/{mutations,adoption,value-cost,value-cost-source-files}.json`; `tests/tooling/{realm-byte-port.mjs,test_preserved_tools.py,test_transfer_limits.py,test_venv_detector.py}` |
| **Records (HI-6).** 002: a host-inputs section, DEC-8 narrowed, the K2.2b order, bounds S and P, and the manifest count. 017: L-59 to L-61 added; L-09, L-11, L-53 and L-58 changed. Layer 3: values, sources, roadmap, authority and execution-cycle. The kernel-ownership inventory becomes 27 files. | `docs/development/{002-implemented-kernel-baseline,017-known-limitations,kernel-ownership}.md`, `mental-model/…`, `tests/conformance/architecture/kernel-landing-zone.test.ts` |
| **The map and its check.** | `packages/kernel/tests/host-input-map.json`, [`host-input-map.test.ts`](host-input-map.test.ts) |
| **Spec.** | [`verification.json`](verification.json) |

## Each finding's closure

| Finding | Closed by (build evidence) |
|---|---|
| HI01-CHK-01 | `holderOf`/`lookup`/`listOf` ask the Proxy question first. Rows C01-*: callable, revoked and array Proxies; a Proxy prototype, including one whose members are all own; setter-only; a hole beside a counting getter; a dense list with a Proxy prototype. The `vm` global row C01-vm-global documents the 017 L-60 limit. |
| HI01-CHK-02 | Rows C02-*: `available` as `[]`, `{}`, own `undefined`, bad roots and malformed bytes; a function and a `null` `initialInput`; Proxy payload and authority. C02-bytes-owned shows the copy owns its bytes. |
| HI01-CHK-03 | `snapshotRule` and `readPolicyRule` read only the snapshot. PG-SHAPE rows cover the inherited `accounts`, the inherited consent getter, a Proxy prototype, an extra key with an invalid kind, a hole, an accessor element, a Proxy `revisions`, and kind-before-accounts precedence. Rows C03-* cover the scalars of entries 19 and 20. |
| HI01-CHK-04 | R1–R5/R2b/R3b with MF-1a to MF-8, each shown to fire. The brand mutant is refused by each brandless twin. The reflection table is checked against the runtime surface. ABL-B15/B16 map to MF-1e and MF-1b. |
| HI01-CHK-05 | Rows TK-HOLD-NS, TK-REQ-MUT, OUT-ID-SCOPES, OUT-NS-LATE-GETTER, OUT-NS-LATE-CLOCK and ATTR-LATE. |
| HI01-CHK-06 | `binding-facade.ts` converts eagerly into shape-preserving copies; the Outcome adapter stays lazy. Direct core rows exist, and the conversions are mapped. |
| HI01-CHK-07 | Rows C07-* cover each entry's first answer, reads 0 and an unchanged view, plus choice (c)'s namespace and list shapes, unused powers and own-`undefined` powers. |
| HI01-CHK-08 | `copyRefused` and its seven controls; four scenarios with exact reasons; facade decisions in the C07/PG-SHAPE rows. |
| HI01-CHK-09 | `host-input-map.json` (52 files) and its check: paths, statuses and changed manifest rows, in both directions. Remapped DEC-9 and zone-inventory anchors; plain counterparts in each converted test. |
| HI01-CHK-10 | 002, 017 and Layer-3 as above; work bound S counts the copy; `attemptEffect` and `addPolicyRule` gain P; L-58 matches; the manifest count is corrected to 248. |

## Old→new test map

[`packages/kernel/tests/host-input-map.json`](../../../../packages/kernel/tests/host-input-map.json) lists
every changed path under `packages/kernel/tests`, `tests` and `packages/sdk/tests`. For each it gives the
old observation, the new one, a kind (refusal row, plain twin, serial twin, re-anchor, pointer, count and
so on) and the design reference. Manifests list each changed row. The packet check
[`host-input-map.test.ts`](host-input-map.test.ts) fails if a changed path or row is missing from the map,
or if the map lists one that did not change. It lives in the packet directory so later packets' changes
do not break it.

Outside the scope, review-b-02's `controls.mjs` schedules now answer `malformed_value` with 0 inner calls
(232 manifest rows, 0 mismatched). Review-b-01's `controls.mjs` stops at its own `assert.ok(inner)`. That
script is historical evidence and is not edited.

## The K2.2b defect

`PG-SHAPE.accounts-inherited`. At B, `addPolicyRule(Object.create({accounts: [acct-b]}))`, with the
allow's other members own, read the inherited `accounts` as absent. It installed an unconstrained allow,
which admits every account (ledger v1). The facade now snapshots the rule, and `readPolicyRule`
validates only the snapshot. The inherited member is refused as `unsupported_form` at `accounts`, and
the ledger stays at v0. Owner choice 02 decision 3 assigns this fix to this packet under HI-2.

## Deviations and implementer choices

1. **Scalar markers.**
   - Design §2.3 recognized a marker by membership in a Kernel-private `WeakSet`. A marker is instead an
     object whose prototype is a frozen, unexported null-prototype object. Recognition is
     `getPrototypeOf` on a value already known not to be a Proxy, which also runs no host code.
   - The markers live in `host-marker.ts`. `envelope.ts` imports them, and `host-marker.ts` joins the
     codec scope, so the B1-4 closure stays load-time-only. (`host-input.ts` imports admission and
     identity, so it could not join that scope.)
2. **Extra fixture.** MF-8 (an `effectModeAccess()` call outside `effect-mode.ts`) is beyond design §8.4's
   MF-1a to MF-7. It shows that R5 fires.
3. **Report faults.** `reportProtocolFailure` used to contain a fault while reading the report and
   recorded `malformed_value`. The report is now copied first, with no `try`, so a fault escapes as a
   throw with no-call state (design §8.2). The fault oracle's report classes change, and the stale "key
   could not be read" classes go. This is not a plain-data change.
4. **Grammar line.** The `refused+1` line of the case grammar now says a recorded refusal also advances
   the version by one. That was already the behavior at B; no row text changed.
5. **Registry upkeep (packet-tool fixtures).**
   - *Re-anchored mutants.* The h15 family (seven reads, plus h21's rest copy) moved from
     `mayControlScope` into the copier, because `mayControlScope` now reads the frozen copy. Mutant R12
     now reads the host `request` parameter; a read of the copy would be equivalent. R7, I4, I5, B12 and
     callback-inside-apply moved only their anchor text. That makes 14 mutants; the message of `1866455b`
     says 16, which is wrong.
   - *Kills re-checked.* Every re-anchored mutant was run in a scratch copy of the tree: each is still
     killed by its expected targets or probe killers.
   - *Adoption pointers.* 116 triage pointers now name the five renamed tests. 810 pointers to the report
     scenarios' fault-oracle parts, in classes they no longer reach, are dropped; no list empties.
   - *Suite targets.* The five control-observation targets and two origin-regressions targets are
     re-pointed as `authorized_replacement` under owner choice 02. 23 targets at shifted declarations are
     moved.
   - *Holds register.* The register keys each match by leaf location, so it was recomputed at C:
     - Entries follow their test by title path, and the matched claims of 353 entries are recomputed.
       Many of these changes come from `binding-facade.ts`'s eager copy (§8.6). It gives each fresh copy its
       original's prototype, which also matches the released `re-prototyped-built-in` recipe. That match
       is genuine, so it is recorded, not avoided.
     - 16 new or converted leaves join as `unread` under the released V-ENV claim, with no credit and no
       limit, as K2.2b did. Seven entries for removed or renamed leaves are dropped.
     - The two converted leaves that suite targets name (`control-observation:22:3`,
       `origin-regressions:132:1`) get per-entry `not_held` readings stating C's facts. The listing
       leaf's reading is restated for its conversion. Carried readings name the facade's current sites.
     - Every suite target keeps its base register class.
   - *Not this packet's.* Target `dispatch.1426`'s input anchor was already stale at B (its probe imports
     `binding-facade.ts`) and is left as it was. So are the four `kernel-landing-zone.1200.9` targets: at B
     they declare `1225:9`, but the leaf is at `1230:9`, so they were already refused.
   - *Test counts.* The K1.3 and state-owner family counts are unchanged.
6. **Derived preserved table.** The owner approved one temporary `git worktree` of C in the session
   scratchpad (not a clone), because the shared checkout holds `.env` and `.claude/worktrees/`.
   - The first `regenerate --write` at `1866455b` refused ("register entries differ from the recomputed
     matches"). That led to the register upkeep in deviation 5.
   - At `63603f22` it wrote a table (`72311b35`). `corpus` refused it: "a witness member has another
     status". Members whose spans this packet changed had become `refused`, so the witnesses listing them
     were invalid, and `complete` origins with refused members need linked targets. The owner answered,
     and deviation 8 applies those answers.
   - At `c1973114` regeneration wrote the table now at C, compared with B:
     - 1,272 members, the same set.
     - 23 `preserved`, the same members.
     - 21 members move from `unread` to `refused`, each for "span changed or removed". They are tests
       this packet converted, in creation, dispatch, host-members, ingress, receipts, recovery-ambient and
       review-11-probes.
     - The other changes are derived fields: `production_changed` (711), `reads` (418), `reasons` (230),
       `current` (184), `prefix_differences` (73), `register` (21) and `scope` (2).
   - Only the `preserved` field changed at each regeneration. `corpus` then ran at C in the same worktree
     (result in the validation table), and the worktree was removed.
7. **Count corrections.** `fault-sweep.test.ts`'s comment changes from 66 to 104 scenarios. The
   landing-zone file list and the `target-kernel` inventory grow from 25 to 27 files, with no line moved.
8. **[Owner choice 03](owner-choice-03.md)**, which records the owner's four answers given during the build
   (to the corpus refusals from `72311b35` on):
   - *Fault sweep.* The fast subset had grown to 39 because the report and takeover copy-refusal
     scenarios match its prefixes. Instead, the subset gains an exclusion part, `"!refused by the entry
     copy"`, which `fault-child.ts` now understands. The four copy scenarios run only in the complete
     sweep (verify's `kernel-sweeps`), and the pinned test is byte-identical to B, with its 37 count and
     its line positions.
   - *Two complete origins.* Recovery-ambient's "counting inherited accessors" and review 11's "no read,
     no exception" were converted, because their request getters are now refused. Each member gets:
     - a member target, `authorized_replacement` under owner choice 02, linked from its origin's closure;
     - a behavior counterexample;
     - a per-entry `not_held` V-ENV reading at its leaf.

     The readings state that each leaf deliberately installs accessors on `Object.prototype` from test
     code, and that the asserted decision falls under the released V-ENV core claim. The reviewer judges
     them.
   - *Witnesses.* Three single-member witnesses on dispatch's triaged origins, and review 11's TOOLS-02
     witness, are removed: their only members are refused now. Recovery-ambient's TOOLS-02 witness keeps
     its other five members.
   - *Anchors.* `corpus` accepts only whole-statement, file-unique anchors. Recovery-ambient's target cites
     `const refused = …` and two assertions (its `assertIntended(transition, row);` also occurs elsewhere in
     the file). The listing target's input anchor is its whole four-line `Proxy` statement.
   - *Limited origin.* `artifact-73555` (TOOLS-01 owner choice 04) gains dispatch `178:3` and `955:3`. Their
     converted tests leave them refused without a credited target. They are cited under `added` through
     owner choice 03's [list](owner-choice-03/limited-members.json).
9. **[Packet verify run 49151685433](https://github.com/ArrokothI/arrokothi/actions/runs/49151685433)**, at C `13afae09`, failed `tool-tests`, `registered-mutants` and
   `value-cost-mutants`. The other 20 checks passed, including `adoption` (`mappings_complete`) and the 5,929
   repository tests. I had not run those three suites locally, on two wrong premises: that unchanged
   `tests/tooling` and `scripts` made `tool-tests` irrelevant, and that unchanged SDK and capture code made
   the value-cost registry irrelevant. Both pin repository facts this packet moved. By mechanism:
   - *Evidence copies.* Each registry case runs in a temporary copy of the registry's shared files, its
     source trees and the case's own files. `zone-analysis.ts` now imports `host-input-entries.ts`, which no
     copy held, so every case that loads `zone-analysis.ts` failed to load: 17 registered cases (the
     state-owner and K1.3 families, "Test inventory changed or skipped") and one value-cost case. Both
     registries' shared files now add it beside `zone-inventory.ts`, the helper `zone-analysis.ts` already
     imported. A check of every case's copy against the relative imports of its files finds no other new
     escape against B.
   - *Complete source inventory.* `value-cost-source-files.json` lists every source file the value-cost
     probes certify. It gains `host-input.ts` and `host-marker.ts`, as K2.2b added `admission.ts`. This
     failed all 18 value-cost baselines.
   - *Stale anchors.* Two value-cost C1 mutants (MO1, registered twice, and MR1) were anchored on text this
     packet rewrote. They are re-anchored to the copied text with recomputed IDs, as the 14 registered
     mutants were. Every other anchor in both registries occurs exactly once.
   - *Position pins in tool tests.* Three tool tests pin register keys or a target declaration that the
     conversions moved (creation 404→402, 596→594 and 796→794; dispatch 1462→1453; host-members 162→173;
     ingress 503→500 and 922→919), and the limited origin's later lists, which owner choice 03 extended.
     They now name the same tests where they sit; classifications are unchanged.
   - *Realm probe.* BINDING-01's creation probe installed its lexical hop from an own `payload` getter,
     which the entry copy refuses without calling. The hop now fires after the core loads and just before
     the call, over an own data payload. Both recorded observations reproduce unchanged
     ([owner choice 04](owner-choice-04.md) decision 2).
   - *A lost credit.* Under `RC-ELEMENT-READ`, `value-cost.c1.dispatch`'s two converted tests still fail,
     but through the facade's precondition `assert.fail`, which now runs while the plain twins' `Object.keys`
     or `Object.freeze` replacement is live. The witness never credits that. At B the same assertion ran
     before the replacement. Owner choice 04 decision 1 drops the mutant from that case; six other C1 cases
     still kill it.
   - *Spec.* `verification.json` no longer preserves `tests/tooling`, where four files change, each listed in
     the map. It preserves owner choices 03 and 04.

## Limits (017)

- **L-59:** caller identity; release 01 option C is deferred.
- **L-60:** interceptor-backed objects and exceptional descriptor queries (HI01-CHK-01).
- **L-61:** callbacks and ports that run host code mid-operation.
- **L-09:** split in three:
  - the host request is copied;
  - content is validated as before;
  - the Outcome envelope and the wrapper keep the envelope rule.
- **L-11:** R1–R5 are bounded syntactic guards.
- **L-58 and L-53:** updated (the P term; the named foreign calls).

## Validation (local, macOS arm64, Node v26.10.0)

| Check | Result |
|---|---|
| `npx tsc --noEmit -p tsconfig.json` | exit 0 |
| Kernel suite (`packages/kernel/tests/*.test.ts`) | 2,788 tests. One failure, the fault-sweep subset count, since resolved by deviation 8; `fault-sweep.test.ts` rerun 2/2. |
| SDK suite | 787/787 |
| Remaining `npm test` globs | 2,354 tests. Two landing-zone failures (deviation 7) fixed; `tests/conformance/architecture/*` rerun 406/406. |
| `npm test` catalog total | 5,929; the spec's minimum is set to that |
| Targeted HOST-INPUT-01 set (map check, cases, entries, guard, host-members, canonical-intrinsics, effects-surface, landing zone) | 337/337 |
| Fault-sweep full summary | PASSED: 104 scenarios, 29,724 runs, 0 violations |
| Poison sweep | PASSED: off, count, throw and reenter modes, 2,769 tests each |
| `race-search/run.ts` | K13-9 PASSED: 456,976 exhaustive runs, 20,000 supplementary words |
| `fault-oracle.test.ts` + `contract-oracle.test.ts` | 423/423 |
| `check-refusal-registry.py` | 358 checks, 358 registered mutations |
| `registry-check.mjs` | 35 oracle comparisons, 35 mutants |
| Example tests | 18/18 |
| `check:builder-docs` | passed |
| Adoption (`corpus` at `13afae09`, in the temporary worktree) | `mappings_complete`. 1,549 origins (269 complete, 1,280 triaged, none pending); 76 suite targets, 18 credited by reading; 1,226 register entries; preserved table equal to the census |

The rows above ran at or before `13afae09`. No production file, and no test file in the adoption scope,
changed after it. For deviation 9:

| Check | Result |
|---|---|
| `tool-tests`, full, at `d52cc423` | 777 tests, OK (1,585 s) |
| Registry diagnostic: `packet_tools`'s own `run_case` on the commit's blobs, for the cases CI failed (not the guarded operation, so not evidence) | Registered, at `d52cc423`: the 19 invalid baselines now pass, and their 24 mutants are killed. Value-cost, at `d52cc423`: 18/18 baselines pass and 237 of 238 mutants are killed; the 238th is `RC-ELEMENT-READ` in `c1.dispatch`. At `a80e11e0`, that case's baseline passes and its two remaining mutants are killed. |
| Evidence-copy closure: every case's relative imports, B against C | no new escape |
| Realm probe (`realm-probe.mjs`, both creation cases and the JSON shadow) | recorded observations reproduce |
| Mutant anchors, both registries | each of 648 edits matches exactly once |
| Old→new map check at C | 3/3, 52 files |

**Not run locally:**
- The guarded `inventory`, `dimensions` and `mutations` operations as such. The diagnostic above runs the
  cases CI failed; all other registry cases passed in run 49151685433.
- `corpus` at C. No file in the adoption scope changed after `13afae09`, where it passed locally and in CI.
- `value-cost-dimensions`, `value-cost-continuations` and `archive-tests`. They passed in run 49151685433, and
  none of their inputs changed after it.

CI runs the full spec.

## Assessment (implementer, not acceptance)

- **HI-1:** R1/R2 plus the reflection table.
- **HI-2:** the reader, plus the C01, C02, C07 and PG-SHAPE rows.
- **HI-3:** the twelve HI3-* rows.
- **HI-4:**
  - no plain-data oracle expectation, receipt, ID or refusal order changed;
  - every changed observation in the map involves an accessor, inherited member, Proxy or ill-typed caller;
  - the stop rule did not fire.
- **HI-5:** R1–R5, with fixtures, the brand mutant, and ABL-B15/B16's disposition.
- **HI-6:** the record changes above.

**Strongest remaining risk:** the four per-entry V-ENV readings this packet wrote (deviations 5 and 8),
two of them for leaves that deliberately install accessors on `Object.prototype`. Owner choice 03
leaves them to the reviewer's judgment. Next is deviation 9's narrowing of two earlier packets' registry
witnesses (owner choice 04): the realm hop now fires before the call, and `c1.dispatch` no longer kills
`RC-ELEMENT-READ`.

No third-party code, dependency or service was added.

## Handoff

Ready for independent review once CI's packet verify passes. No self-acceptance; the successor release
stays with the owner.
