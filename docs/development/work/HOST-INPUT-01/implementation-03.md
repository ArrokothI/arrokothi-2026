# Implementation report — HOST-INPUT-01, round 3

## Identity

- **Packet:** HOST-INPUT-01, copy every host input once at entry (HI-1 to HI-6), round 3. Governing records:
  - [review 02](review-02.md) (CHANGES REQUIRED of H2 `b0cb06ec0788505a2be07db9223651f1f72c97a4`, HI-R02-01 to
    -05) and [brief 03](brief-03.md), committed together at `7c30be0b`;
  - [owner choice 06](owner-choice-06.md) (`50b394ca`), the 006 stop-and-redesign decision. It governs and
    narrows brief 03: route (b), a refined finishable claim; one claim table; no redesign, design check or
    split; scope stays at owner choice 05; review 03 is bounded (decisions 1–5);
  - [design 03](design-03.md) (`8eca38ab`), the claim table, committed before any round-3 change;
  - unchanged: designs 01 and 02, reports 01 and 02, and owner choices 01–05.

  Process: [006](../../006-development-process.md), [008](../../008-implementation-report.md),
  [017](../../017-known-limitations.md).
- **Implementer:**
  - Product: the Claude Code desktop app on the owner's Mac (Darwin arm64).
  - Model: Claude Opus 5.5 (`claude-opus-5-5`), effort XHigh, Ultracode off (owner choice 06 decision 6).
  - Session: `337901e9-6722-46e4-abc6-86f4d007c8a8`, 2026-12-14, the session that built rounds 1 and 2,
    continued across context compaction. No subagents.
  - Tools: Node v26.10.0 from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, Python 3, git.
- **Branch:** `claude/host-input-01`, from owner choice 06 at `50b394ca6f5ad12cabe237ebbccfd514e2292e8c`.
  Base B is unchanged: `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78`. Payload C3 is
  `41c7a3955b8a02f76470aa3e6521e9dda9878bd8`, built from these commits:
  1. `8eca38ab`: design 03 (order of work 1).
  2. `90cf76ac`: the expected observations, before the test changes that make them fail: the registry
     case `host-input.claim-controls` (19 mutants, each with the schema tests it must fail), its coverage
     family, and the [controls probe](round-03/controls.mjs) (order of work 2).
  3. `2567f7fd`: the schema test (HI-R02-02, -03, -05).
  4. `0c0e412a`: the records (HI-R02-01, -04) and the map.
  5. `66a27783`: the case's register entry and the verification spec.
  6. `41c7a395`: an accepted copy compared as `{ ok: true }` (deviation 2).
- **Candidate H3:** the commit that contains this report. C3..H3 changes exactly the spec's administrative
  allowlist: this report and the 007 row.
- **Push:** C3 and H3 are pushed once the owner approves. H3's SHA and the CI run ID go in the external
  handoff.

## Changes and coverage

Production behavior is unchanged. In `packages/kernel/src` only two comments of `host-input.ts` change.
Round 3 changes one test file, one registry case with its register entry and coverage family, the map,
the spec, 002 and `values.md`.

### Each finding's closure

| Finding | Mechanism | Closing test | Control that fails it (registered unless marked) |
|---|---|---|---|
| HI-R02-01 (P1) | 002's rule paragraph states the lookup condition and the all-own case; 002's summary adds the reached Proxy prototype; `values.md` separates the four refused shapes from the scalar and byte-root Proxy; the `copyRuleEntry` comment says the same. Answers unchanged. | Entry 18's generated cases (each member "missing, over a Proxy prototype": `unsupported_form` at `""`) and its twin "rule: every member own, over a Proxy prototype", now compared with the plain input's answer (version 1); `C07-diagnostic-proxy` | HI-SH-06 (the rule's Proxy prototype read as absent: entry 18's refusal test); HI-SE-09 (an all-own rule refused: entry 18's twin test). Review 02's `rule` pair reproduces: version 1, then version 0 without `consent`, zero traps |
| HI-R02-02 (P1) | Every method of the Driver (`deliver`, `isSafeToReplace`, `requestCancellation`), the clock, the contract port and the adapter is counted; each fake is checked against `Required<...>` of its interface. The submit's envelope has a getter for every `OutcomeEnvelope` member, from a list checked against the interface (`emissions` included). | "entry 8 requestTakeover: every schema position …" (`driver`); "entry 7 submitOutcome: every schema position …" (`executionId`, `emissions`); "entry 13 cancelExecution: every schema position …" (cancellation) | HI-SE-01 (review 02 `driver`), HI-SE-03 (`executionId`), HI-SE-04 (`emissions`), HI-SE-02 (a cancellation request on a refused cancellation copy). Dropping `requestCancellation` from the fake or `emissions` from the list fails the typecheck |
| HI-R02-03 (P1) | The member-tree test labels each schema leaf with its kind (scalar, list, byte root, nested record) and judges each copied value's kind from the copy alone. The rule sample stays one fixed value per member name. | "copy schemas: each copier's copy of the full plain input has exactly the schema's member tree and kinds" | HI-SE-06 (review 02 `accounts`), HI-SE-07 (`revisions`); HI-DR-01 to -03, review 02's facts edits (a schema omission, a copier-only member, a schema-only member) |
| HI-R02-04 (P1) | Report 02 deviation 5's last sentence is corrected below; 002's ambient-reads paragraph states the windows' scope. No sweep change (owner choice 06 decision 3). | Review 02's [poison observation](review-02/poison.mjs), rerun at the round-3 schema test: takeover copies 54 inside windows and 54 outside, rule copies 0 of 98 inside, the TDZ case 0 of 2 | The 54 takeover copies inside show the observation is live |
| HI-R02-05 (P2) | The views include the claimed owner's currency: an attempt with it and a key naming no Effect answers `unknown_effect` while it is current, `stale_dispatcher` once superseded. After the cases the next claim must take the world's epoch plus one. | "entry 16 attemptEffect: every schema position …" (per case); the final claim (per test) | HI-SE-05 (review 02 `owner`); HI-SE-08 (a refusal that creates an Execution) |

Review 02's probe at C3, each mode in its own process: `control` passes 36/36. Each of `driver`,
`executionId`, `emissions`, `owner`, `accounts` and `revisions` fails exactly one test, the one named in the
table. At H2 `executionId` already failed entry 7, and the other five passed.

### Report 02's poison sentence, corrected (HI-R02-04)

Report 02 said: "The schema and cases tests still run the same copiers' refusals under poison." That holds
only for copies made inside a call of a public coordinator method, because the preload wraps the
coordinator's prototype. The Effect facade's entries and the tests' direct copier calls run outside every
window. So the rule snapshot's refusals (`addPolicyRule` is a facade entry), the other facade entries' and
every direct copier call are not run under poison. The reads test has no windows. The round-1 sweep's
scope is unchanged.

### The final claim table

Design 03 §2 states each claim in full, with where it is stated. These are the results at C3.

| ID | Claim (short) | Check | Control and result at C3 |
|---|---|---|---|
| CT-01 | Each public entry copies each host parameter first and returns its refusal second | Guard test R1, R2, R2b; entries test by reflection | Must-fail fixtures MF-1a to MF-9 fire; MF-9a fires none (guard test, 1,058/1,058 in the spec's argv) |
| CT-02 | Private code reads only the branded copies | Guard test R3 to R5, brand-deletion twins | The same fixtures; L-11 bounds the guard |
| CT-03 | The refused shapes, by position, run no host code | Each entry's generated refusal test | HI-SH-01 to -05: killed, failing 14 to 17 entry refusal tests each |
| CT-04 | An all-own holder over a Proxy prototype and a dense list over one are answered as the plain input | The twins, 87 of them compared with the plain answer; `C01-*` rows | HI-SE-09: killed (entry 18's twin test) |
| CT-05 | A scalar Proxy becomes a marker; a byte-root Proxy is a byte issue; a Proxy diagnostic enters the hold | Scalar and byte twins; `C07-diagnostic-proxy`, `C02-*` | HI-SH-07: killed (10 twin tests) |
| CT-06 | The rule snapshot's inherited and Proxy-prototype refusals, with the lookup condition | Entry 18's cases and twin | HI-SH-06 and HI-SE-09: killed |
| CT-07 | The complete answer in each entry's channel | Each generated case | HI-WC-01 to -17: killed, each failing only its entry's test |
| CT-08 | No getter, setter or trap runs; the refused submit leaves every envelope member unread | `hostCalls`; entry 7's envelope | HI-SE-03, -04: killed |
| CT-09 | No Driver, clock, port or adapter method is called | Per-method counters, typechecked fakes | HI-SE-01, -02: killed |
| CT-10 | Nothing is recorded that the views show; the owner stays current; the epoch does not move | Views, owner probe, final claim | HI-SE-05, -08: killed |
| CT-11 | Every declared position is generated | `casesOf` over the entry table | HI-DR-03: killed (entry 9's refusal test and the tree test) |
| CT-12 | The binding rejects name, member and kind drift; not optionality, gates or order | The two `copy schemas:` tests | HI-SE-06, -07, HI-DR-01 to -03: killed |
| CT-13 | First violation wins: shared reader and rule only | `C07-first-member`, `C07-first-argument`, both rule order rows | Probe `actor-order`: 6 of 74 cases-test tests fail, `C07-first-member` among them; probe `rule-order`: both order rows fail |
| CT-14 | The copy's cost (S and P) | Reads test `R01-*`, `R02-*` | Probe `round1-copier`: 8 of 26 fail |
| CT-15 | Poison windows are public coordinator calls only | Review 02's poison observation | As in HI-R02-04's row |
| CT-16 | A throwing descriptor query escapes; only the rule snapshot contains it | `R2-inspect-tdz`, `R2-rule-tdz`; R2 for the other entries | R2's must-fail fixtures; the per-entry throw beyond `inspect` is not observed (L-60) |
| CT-17 | Each swept control's copy-refusal exit has a `copyRefused` scenario | Exit inventory | `CHECKS.exitReached` |
| CT-18 | The `choice01` inventory and the old→new map | Map test | The map test's own checks |
| CT-19 | Stated limits: L-09, L-11, L-59, L-60, L-61 | Not observed | — |

The probe controls (CT-13, CT-14) are not registered: the cases test imports the operation-contract
package, and the reads test loads its own Kernel instance, so neither runs from a registry evidence copy.
Their commands are in the probe file's header.

**Outside the table.** 007's entry (line 485) summarizes the release scope as "refuses accessors, inherited
members and Proxies". That is the owner's release text. It is broader than CT-03 to CT-05, because a Proxy
at a scalar or byte position is not refused. The implementer does not edit it.

### Records aligned with the table

- **002:** the summary under the capture rules (the reached Proxy prototype); ambient reads (the poison
  windows' scope); `attemptEffect` step 1 ("no getter or trap run and nothing recorded", where it said
  "nothing run, read or recorded": the copy reads descriptors); the rule paragraph (the lookup condition);
  "Refused shapes" (where precedence is observed); "No catch-all" (where the throw is observed, and that
  only the snapshot has a `try`); "Evidence" (exactly what the schema test compares and does not, and
  both registry cases).
- **`values.md`** 222–224: the refused shapes and the scalar and byte-root exception.
- **`host-input.ts` comments:** `copyRuleEntry`'s lookup condition; `COPY_SCHEMAS`'s binding and its bounds.
- **The schema test's header:** what each case compares, what the twins compare, and what the binding does
  not compare.
- **The map:** the schema test's entry, the new registry case, its coverage family and register entry.

017 is unchanged. Each claim the tests do not observe is narrowed in place to what they do (CT-10, CT-12,
CT-13, CT-15, CT-16), and the remainder of CT-16 is already L-60's.

### Deviations and implementer choices

1. **One new registry case instead of more mutants in `host-input.wrong-channel`.** The controls are not
   wrong-channel edits. A new case keeps each case's assertion name true. It needed a register entry and
   a coverage family. Its register matches, recomputed by `register_case_matches`, are Proxy, V-ENV and
   re-prototyped-built-in, the same as the wrong-channel case's, whose own matches did not change.
2. **An accepted copy compared as `{ ok: true }`.** At `66a27783`, HI-SH-03, HI-SH-05 and HI-DR-03 failed
   exactly their expected tests, but `packet_tools` scored them `observed`, not `killed`. The failing
   assertion compared the copier's whole accepted copy, which holds markers and byte copies, and the
   registry's witness credits only assertions over plain operands. The test now compares
   `{ ok: true }` for an accepted copy and the refusal itself otherwise, which is the same observation.
   All 19 are then killed.
3. **The rule's all-own pair is a twin, not a new row.** Review 02's `rule` probe pair is held by entry 18's
   generated case and its twin, which is now compared with the plain answer. No manifest row was added.
4. **Stop rule.** No stable plain-data answer, public member, refusal order or Driver or port contract
   changed, and no row needed new semantics. The stop rule did not fire.

## Validation and interpretation

Local, macOS arm64, Node v26.10.0. The temporary worktree (owner choice 03) is the only other checkout.

| Check | Result |
|---|---|
| `npm run typecheck` at C3 | exit 0 |
| `npm test` at `66a27783` (C3 changes only one assertion of the schema test after it) | 5,996 tests, 0 failures, none skipped |
| `host-input-tests` argv of the spec, at C3 | 1,058/1,058 |
| `host-input-schema.test.ts` at C3 | 36/36; 862 generated cases and 129 twins, as in round 2; 87 twins compared with the plain answer |
| `host-input-map.test.ts` at C3 | 5/5 |
| `host-input.claim-controls`, run as `packet_tools` runs target cases (`target_control`, `run_targets`, `target_outcome`) on C3's blobs; diagnostic, not the guarded operation | control valid, 36 leaves; 19/19 reached and killed, each failing exactly its expected tests |
| `host-input.wrong-channel`, the same way at C3 | 17/17 killed, each failing only its entry's test |
| Both cases' register matches, recomputed by `register_case_matches` at C3 | Proxy, V-ENV and re-prototyped-built-in, as stored |
| The 19 controls at H2's schema test (in-memory edits) | HI-SE-03, -08 and -09 already fail; HI-SE-01, -02 and -04 to -07 survive |
| Review 02's probe at C3 | as stated under "Each finding's closure" |
| Review 02's poison observation at the round-3 schema test | as stated under HI-R02-04 |
| The controls probe at C3 | `control` 26/26; `actor-order` 6 of 74 fail; `rule-order` 2 of 26; `round1-copier` 8 of 26 |
| Poison sweep, all four modes, `host-input-schema.test.ts` alone, at C3 | passed: off, count, throw and reenter each 36/36; 4,739 windows and traced calls per run; 170 caller firings in each poisoned mode |
| `regenerate` at C3 (worktree) | `table_current`: 1,272 members, none changed, added or removed |
| `corpus` at C3 (worktree) | `mappings_complete`: 1,549 origins, none pending adoption or revalidation |
| `check:builder-docs` at H3 | passed: 75 Markdown files, 2,584 local links |

**Not run locally:** the full `kernel-sweeps`, `tool-tests`, the guarded `inventory`, `dimensions` and
mutation operations as such, and the other spec checks. No tooling, sweep or Kernel source changed in this
round. CI runs the full spec at C3.

## Limits (017)

Unchanged: L-09, L-11, L-58, L-59, L-60 and L-61. This round adds no limit. It narrows the claims the
tests do not observe in place: CT-10 to what the views and the owner show, CT-12 to name, member and kind
drift, CT-13 to the shared reader and the rule, CT-15 to the coordinator's calls, CT-16 to `inspect` plus
R2's structure.

## Assessment (implementer, not acceptance)

- **HI-R02-01 to -05:** closed as owner choice 06 decision 3 states. Each review-02 mode now fails a
  maintained test, and each is registered in `host-input.claim-controls`.
- **The claim table:** every row names a check and a control, except CT-19, whose rows are limits. Each
  control was run at C3 and fails as stated.

**Strongest remaining risk:** the evidence still runs one ordinary state (owner choice 05). An observation
the views do not show is not compared, for example an internal counter that moves without a visible
change. CT-10 states that bound. The probe controls (CT-13, CT-14) are not run by CI.

No third-party code, dependency or service was added.

## Handoff

Ready for the bounded review 03 (owner choice 06 decision 5) once CI's packet verify passes at C3. No
self-acceptance; the successor release stays with the owner.
