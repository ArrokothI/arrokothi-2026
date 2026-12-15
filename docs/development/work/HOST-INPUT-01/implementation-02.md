# Implementation report — HOST-INPUT-01, round 2

## Identity

- **Packet:** HOST-INPUT-01, copy every host input once at entry (HI-1 to HI-6), round 2. Governing records:
  - [review 01](review-01.md) (CHANGES REQUIRED of H `0b37bb91125172d659d2cea1666ff09bd390acac`) and
    [brief 02](brief-02.md), committed together at `0c60b5e0`;
  - [owner choice 05](owner-choice-05.md) (`eba5ab92`). It overrides brief 02's HI-R01-04 row (decision 2,
    "b+": schema-generated tests at one ordinary state) and its HI-R01-06 row (decision 4: not required;
    this report states the windows). It requires HI-R01-01 to -05, and HI-R01-07 if small (decision 3).
    No design check (decision 5); review 02 is a bounded delta (decision 6);
  - [design 02](design-02.md) (`6dc89b96`), answering brief 02's five questions;
  - unchanged: [design 01](design-01.md) as amended, [report 01](implementation-01.md), and owner choices 01–04.

  Process: [006](../../006-development-process.md), [008](../../008-implementation-report.md),
  [017](../../017-known-limitations.md).
- **Implementer:**
  - Product: the Claude Code desktop app on the owner's Mac (Darwin arm64).
  - Model: Claude Opus 5.5 (`claude-opus-5-5`), effort High, Ultracode off (owner choice 05 decision 7).
  - Session: `337901e9-6722-46e4-abc6-86f4d007c8a8`, 2026-12-13, the session that built round 1, continued
    across context compaction. No subagents.
  - Tools: Node v26.10.0 from `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`, Python 3, git.
- **Branch:** `claude/host-input-01`, from owner choice 05 at `eba5ab922788d5d84472d08a8c438ca0a4a7f27d`.
  Base B is unchanged: `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78`. Payload C2 is
  `49617b6ac59df1e27068969a49dbf1feb5d4c309`, built from these commits:
  1. `6dc89b96`: design 02, before any code (order of work 1).
  2. `121c0bbc`: the expected observations, before their runners: `host-input-reads.json` (25 rows) and
     the three `R2-` rows of `host-input-cases.json` (order of work 2).
  3. `8fa50db6`: the copier code (HI-R01-01) and the callee check with MF-9 and MF-9a (HI-R01-07).
  4. `fa1f1513`: `COPY_SCHEMAS`, the schema-generated tests, the reads test, the `R2-` runners, the
     activation-identity arms, the map's `choice01` inventory and its guard.
  5. `f879a915`: the wrong-channel registry case, its coverage family and its register entry.
  6. `ad1c0ea7`: the records and the verification spec.
  7. `9e939f53`: the preserved table, regenerated at `f879a915` in the temporary worktree; the map's last
     entries; the repository test minimum. This was the first C2.
  8. `39589c50`: the first H2. [Packet verify run 49209272208](https://github.com/ArrokothI/arrokothi/actions/runs/49209272208)
     failed `kernel-sweeps` at the first C2 (deviation 5). The fix sits on it, so C2 carries this report's
     first version, which H2 revises.
  9. `49617b6a`: the fix (deviation 5).
- **Candidate H2:** the commit that contains this report. C2..H2 changes exactly the spec's administrative
  allowlist: this report and the 007 row.
- **Push:** C2 and H2 are pushed once the owner approves. H2's SHA and the CI run ID go in the external
  handoff. The first push carried the first C2 `9e939f53` and H2 `39589c50`.

## Changes and coverage

### Each finding's closure

| Finding | Mechanism | Closing test or row |
|---|---|---|
| HI-R01-01 (P1) | `copyRuleEntry`'s own-key pass captures each own key's descriptor once into a frozen `OwnCapture` (keys and descriptors); `ruleMember` and `ruleList` read from it through `capturedMember`, and a member it lacks walks the prototype from there. Every list copier reads `length` once (`lengthOf`). | `host-input-reads.test.ts`, rows `R01-*`: the eight-field rule (one query per member, `ownKeys` 1, each list's `length` 1), absent-over-prototype, both error orders (accessor before unknown, unknown before accessor), inherited before content, the caller's and approver's lists, a caller absent over a prototype. Against the round-1 copier, 8 of the 26 tests fail. Review 01's `count` probe at head: each rule member 1, each `length` 1. |
| HI-R01-02 (P1) | No code change: the cost is real and now stated. 002 defines S and P as the copy's descriptor queries (each declared member reached, one per prototype walked for a member that is not owned, one `length` and one query per element, one per own key of a rule). `decideConsent` and `withdrawEffect` gain P; 017 L-58 cites the same definition. | `host-input-reads.test.ts`, rows `R02-*` at depths 0, 1 and 32 for the withdrawal key, the consent request, the attempt key, the rule and the `inspectEffects` caller; the scalar entries (`R02-remove-scope-chain`, `R02-inspect-policy-chain`) count nothing. Review 01's numbers are among them: withdrawal 2 → 66 and consent 4 → 132. |
| HI-R01-03 (P1) | The records state refusals by position (002 "The copy", "Refused shapes", "What is not copied", "No catch-all"; 017 L-09 and L-60; `values.md`; the `identity.ts` and `host-input.ts` comments). | Twins: `C01-caller-proxy-prototype-all-own`, `C01-dense-proxy-prototype-list`, `C07-diagnostic-proxy`, `C02-payload-proxy`, `C02-authority-proxy`; the rule catch with a module namespace in its dead zone (`R2-rule-tdz`, `R2-inspect-tdz`, using `host-input-tdz.ts`); and the schema test's generated twins (below). |
| HI-R01-04 (P1) | `COPY_SCHEMAS` in `host-input.ts` declares each copier's parameters and positions, nested ones included. The copiers stay written out; the schema is bound to them both ways. | `host-input-schema.test.ts`: per shape-bearing entry, one test of every position × shape (862 cases in all) and one of its twins (129); two binding tests. Registry case `host-input.wrong-channel`: 17 mutants, each killed by its own entry's test only. |
| HI-R01-05 (P2) | The map gains a `choice01` inventory (14 entries, each base observation run against B's sources), grammar kinds `visibility`, `shape`, `content`, `follow-up probe` and `serial twin` (reserved), and the CS-NS relabel. `activation-identity.test.ts` compares visibility again. | `R2-input-ns-number` (the input-call namespace case, which had no test); the map guard's two new tests; "identity classification follows scope and control power on takeover/recover/protocol". |
| HI-R01-06 (P3) | Not corrected (owner choice 05 decision 4). | Stated below. |
| HI-R01-07 (P3) | `callsCopier` in `zone-analysis.ts` accepts a call only when its callee resolves, through an import alias, to the row's copier exported by `src/host-input.ts`. | MF-9 (review 01's local shadow in `inspect`): R2 and R1. MF-9a (the copier imported under another name and called first): no rule. |

### Round 1's coverage statement, corrected

Report 01 said, for HI01-CHK-07, that the C07 rows "cover each entry's first answer, reads 0 and an
unchanged view". They did not: they sampled positions, so review 01's `inspectEffects` channel mutant
survived all 71 manifest tests. Its HI-4 assessment, "every changed observation in the map involves an
accessor, inherited member, Proxy or ill-typed caller", held only for the files listed. The map lacked the
choice-01 deltas (both namespace throws, the character scan) and mislabelled CS-NS as a serial replay.

What round 2 covers, and no more:
- **Every shape-bearing entry (17), every schema position, each forbidden shape**, at one ordinary state:
  E with its first exchange open, a hidden E2 in tenant-b, a claimed dispatch owner.
  - The shapes:
    - a holder that is a Proxy over an object, a function or an array, or a revoked Proxy;
    - per member: an own getter, a setter alone, inherited data, an inherited getter, and a missing member
      over a Proxy prototype;
    - per actor list: a Proxy, a hole over an inherited getter, an accessor element, an array-like object and
      a non-string element;
    - a non-string `namespace`;
    - the rule's list codes.
  - Each case pins:
    - the complete answer in the entry's channel and the copier's own path and shape;
    - zero getter, setter or trap calls;
    - zero clock, Driver, port or adapter calls;
    - unchanged views of both Executions, the visible list, the pending timers and Effects, and both
      scopes' policy.
  - `submitOutcome` gets an envelope whose every member is a getter over a Proxy prototype; it stays unread.
- **Twins**, each on a fresh state:
  - the full plain input;
  - a Proxy at each scalar and byte position;
  - each holder all-own over a Proxy prototype;
  - each actor list dense over a Proxy prototype.
- **Not covered** (owner choice 05 decision 2):
  - shapes crossed with visibility, powers, a stale owner or simultaneous faults;
  - precedence between two faulty fields beyond the shared reader's row (`C07-first-member`) and the
    rule copier's two order rows (`R01-rule-accessor-before-unknown`, `R01-rule-unknown-before-accessor`).

### Brief 02's counterexamples

| Counterexample | Where |
|---|---|
| eight-field rule; both policy lists; actor lengths | `R01-rule-eight-fields`, `R01-caller-lists`, `R01-approver-lists` |
| empty prototype chains | `R02-*` at 0, 1 and 32 |
| all-own Proxy prototype | `C01-caller-proxy-prototype-all-own`; generated twins |
| inert diagnostic | `C07-diagnostic-proxy` |
| wrong `inspectEffects` channel | `HI-WC-14` in `host-input.wrong-channel` |
| both namespace throws; character scan | `C07-ns-create-number`, `R2-input-ns-number`; `C07-scopes-string` |
| hidden bad identities | the activation-identity arms |
| report and inspection windows | review 01's probe, kept as it is (below) |
| local copier shadow | MF-9, MF-9a |

### HI-R01-06: the windows the evidence covers

`review-11-probes.test.ts` is unchanged. Its arms install the residue after the plain report returns and
count through inspection; the adoption register's `not_held` reading covers that inspection claim, which
review 01 accepted. `recovery-ambient.test.ts` installs before the operation and keeps the residue through
the post-copy decision and the commit, then restores it before a separate inspection. Review 01's probe at
this head shows the division:
- `window` (a read just after the report copy) escapes the review-11 arms and fails three
  `recovery-ambient` arms (protocol-enter throw, reenter and residue);
- `inspect-window` (a read in inspection) fails exactly the three review-11 arms.

The probe stays in [review-01/probe.mjs](review-01/probe.mjs); its mutants are not registered.

### HI-R01-07: the remaining limit

The guard resolves the callee's symbol, so a local function or alias named like a copier no longer
satisfies R2. It is still a bounded syntactic check over the declared entries (017 L-11), with two
known edges:
- Only an identifier callee is recognized. A call through a namespace import
  (`hostInput.copyTargetEntry(...)`) is reported by R2: a false refusal, not an escape.
- The declaration's file is matched by base name, as the rest of the zone analysis matches files. The
  zone holds one `host-input.ts`.

### Other changes

- `host-input-reads.test.ts` replaces `Object.getOwnPropertyDescriptor` and `Reflect.ownKeys` with counting
  wrappers, then loads its own instance of the Kernel's modules: a resolve hook marks each relative import
  it makes, and each one those modules make, with the query `?host-input-reads`. The copier in that
  instance captures the wrappers whatever loaded the Kernel first. It counts only objects a row marks.
- `host-input-schema.test.ts` builds its coordinator with `createTestEffectCoordinator` and fake ports. It
  imports only Kernel sources and `harness.ts`, not `effects-kit.ts`, which imports the
  `@arrokothi/operation-contract` package, so the registry case runs it from the files it declares. The throw channel is captured and compared with `deepEqual`;
  `assert.throws` takes a callback, which the target witness never credits.
- `host-input-tdz.ts` imports its own namespace and throws before its export's declaration; the error
  carries the namespace. It writes no global.
- The map's grammar also names the kinds round 1 used without defining (`plain port`, `selection`,
  `inventory`, `pointer`, `target`, `census`, `limit`, `re-anchor`); a guard test now requires every kind
  to be in the grammar.

### Deviations and implementer choices

1. **The schema is verified, not generative.** `COPY_SCHEMAS` declares positions, and the copiers stay
   written out. Generating the copiers from the schema would move the zone inventory's sites and the
   ablation anchors in `actorFields`. The binding tests make a drift fail either way.
2. **The register entry is `unread`.** `register_case_matches` recomputes Proxy, V-ENV (the shared
   `harness.ts` and `binding-facade.ts` closures) and re-prototyped-built-in for the new case. It follows
   K1.4-candidate's precedent: unread under V-ENV with BINDING-01's release, no credit and no limit.
3. **A count in a commit message.** `fa1f1513`'s message says 124 twins; the test generates 129. The
   numbers here are the test's.
4. **Stop rule.** No stable plain-data answer, public member, refusal order or Driver or port contract
   changed. `COPY_SCHEMAS` is a new export of an internal module (`host-input.ts`), not of the package
   entry. The stop rule did not fire.
5. **Packet verify at the first C2 failed `kernel-sweeps`; the other 23 checks passed.** Two causes,
   both in this round's new tests:
   - **The reads test under the poison sweep's preload.** The sweep imports `preload.ts`, which loads the
     Kernel, into every test-file process. The reads test installed its wrappers after that load, so the
     Kernel held the real built-ins, and 23 of its 26 tests counted nothing, in every mode. The test assumed
     it was the first to load the Kernel in its process. It now loads its own instance (above), so the
     counts hold under any preload. The preload neither wraps nor poisons that instance: the file has 0
     windows, and its calls are not poisoned. The schema and cases tests still run the same copiers' refusals under poison.
   - **The sweep's budget.** The run hit the spec's 2,400 s in the `reenter` mode. The schema test added
     8,056 poisoned windows to round 1's 19,366, and each poisoned mode took about 835 s instead of 340 s.
     Each refusal test now takes one baseline view and compares every case with it: 4,676 windows, and
     136 s instead of 237 s in `count` mode locally. The spec gives `kernel-sweeps` 3,600 s, the most
     `packet_tools` accepts.
   Locally, `kernel-sweeps` now passes in 1,153 s. Estimated from round 1's CI times and this run's per-window
   cost, CI should need about 2,700 s: more than the old 2,400 s, and about three quarters of the cap. Later packets' specs copy
   2,400 s, so they will need the larger budget. A packet that grows the Kernel suite much further will
   reach the cap, and the sweep's own cost becomes an owner question then.

## Validation and interpretation

Local, macOS arm64, Node v26.10.0. The temporary worktree (owner choice 03) is the only other checkout.
From the first C2 `9e939f53` to C2, only `host-input-reads.test.ts`, `host-input-schema.test.ts`, their
map entry and the spec's sweep budget changed (with this report and the 007 row in between). No source
file changed, and no file named in `adoption.json`.

| Check | Result |
|---|---|
| `npm run typecheck` at C2 | exit 0 |
| `npm test` at the first C2's content | 5,996 tests, 0 failures; the spec's minimum is raised from 5,929 to that. The two tests changed after it pass at C2 in the next row. |
| `host-input-tests` argv of the spec, at C2 | 1,058/1,058 |
| `kernel-sweeps` (`npm run test:kernel-sweeps`) at C2 | passed, 1,153 s: exit inventory 67/67; fault sweep 104 scenarios, 30,858 runs, 0 violations; poison sweep 2,836 tests in each mode, `off` 86 s, `count` 340 s, `throw` 359 s, `reenter` 358 s; 24,063 windows, each probe live, no zone firing |
| Poison sweep, all four modes, `host-input-reads.test.ts` alone, at C2 | 26/26 in each mode; 0 windows |
| Poison sweep, `off` and `count`, `host-input-schema.test.ts` alone, at C2 | 36/36; 4,676 windows, each probe live, no zone firing; `count` 136 s |
| `host-input-map.test.ts` at C2 | 5/5, 58 files; a misspelt `choice01` row is reported |
| `host-input-reads.test.ts` against the round-1 copier (`121c0bbc`'s `host-input.ts`), at C2 | 8 of 26 fail: the test discriminates |
| `host-input.wrong-channel`, run as `packet_tools` runs target cases (`target_control`, `run_targets`, `target_outcome`) on C2's blobs; diagnostic, not the guarded operation | control valid, 36 leaves; 17/17 mutants reached and killed, each failing only its own entry's leaf. The same at the first C2. |
| The wrong-channel case's register matches, recomputed by `register_case_matches` at C2 | Proxy, V-ENV and re-prototyped-built-in, as stored |
| Mutant anchors, both registries | each of 663 edits matches exactly once |
| Review 01's probe: `head`, `count` | each rule member 1 query, each `length` 1; depth 0/32 withdrawal 2/66 reads and consent 4/132 (stated by P); both namespace cases `malformed_value`; character scan refused; all-own and scalar Proxy accepted with 0 traps; the module namespace in its dead zone still throws from `inspect` and is contained by `addPolicyRule` |
| Review 01's probe: `window`, `inspect-window` | `window`: 3 `recovery-ambient` failures, review-11 arms pass; `inspect-window`: the 3 review-11 arms fail |
| Review 01's probe: `channel` | the mutant `unknown_destination` in `inspectEffects` passes all 74 tests of that run, which does not include the schema test; registered as `HI-WC-14`, it is killed |
| Review 01's probe: `guard` | each fixture reports its own rules (MF-1d, the positive control, none); MF-9 and review 01's shadow report R2 and R1; MF-9a reports none |
| `regenerate` at `f879a915` (worktree) | `table_differs`, then `--write`: `table_written`, 1,272 members, 5 changed, 0 added, 0 removed |
| `corpus` at the first C2 (worktree) | `mappings_complete`: 1,549 origins (269 complete, 1,280 triaged, none pending); 76 suite targets, 18 credited by reading; 1,227 register entries over 321 cases (one more of each: the wrong-channel case), none failing rule 1 |
| `tool-tests` at the first C2 | 777 tests, OK (1,072 s) |
| `check:builder-docs` at H2 | passed: 75 Markdown files, 2,579 local links and anchors; every link in this report and the 007 row resolves |
| Choice-01 base observations (`base01/run.mjs`, B's sources through a load hook) | each `choice01` entry's "before" reproduced at B and its "after" at the round-2 sources |
| Packet verify run 49209272208 at the first C2 (CI) | 23 of 24 checks passed, `tool-tests`, `adoption`, the three mutation registries, `repository-tests` (5,996) and `host-input-tests` (1,058) among them; `kernel-sweeps` failed (deviation 5) |

The probe rows ran at the first C2; no source file changed after it.

**Not run locally:** the spec's guarded `inventory`, `dimensions` and mutation checks as such (the
wrong-channel row above runs one case). They passed in run 49209272208 at the first C2. CI runs the full
spec at C2.

## Limits (017)

- **L-09, L-58, L-60:** qualified as above.
- **L-11:** R1–R5 stay bounded syntactic guards; the callee is now resolved by symbol.
- **L-59, L-61:** unchanged.

## Assessment (implementer, not acceptance)

- **HI-R01-01 to -05:** closed by the tests and rows in the table, each committed after its expected
  observation where design 02 required one.
- **HI-R01-07:** closed within the guard's declared bound.
- **HI-R01-06:** stated, not corrected, as owner choice 05 decided.

**Strongest remaining risk:** the schema test runs one ordinary state. An entry whose refusal channel
depends on state, such as a hidden target or a stale owner, is tested only where the C07 and admission
rows already sample it. Owner choice 05 decision 2 accepts that bound.

No third-party code, dependency or service was added.

## Handoff

Ready for a bounded delta review (owner choice 05 decision 6) once CI's packet verify passes at C2. No
self-acceptance; the successor release stays with the owner.
