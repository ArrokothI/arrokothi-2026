# HOST-INPUT-01 · Independent review 02

**CHANGES REQUIRED** for H2 `b0cb06ec0788505a2be07db9223651f1f72c97a4`.
Record `CHANGES_REQUESTED`. The rule reader now meets the single-observation requirement.
I found no production regression or P0 in this search. The current records still promise
refusals and test coverage that direct counterexamples contradict. **Stop and redesign
applies before another correction.**

## Identity and scope

OpenAI Codex desktop, GPT-6, High requested by the owner (no separate runtime effort
readout). Independent review-02 session, 2026-12-14 New York, Darwin arm64. Local shell,
Git history and GitHub Actions artifact access. No subagents, clones, additional worktrees,
candidate edits or third-party additions. Review branch `codex/host-input-01-review-02`
starts at H2 on `claude/host-input-01`.

| Identity | Commit |
|---|---|
| Release base B | `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` |
| C | `a80e11e07d3104df63967dba79a6bdb71dd8a70f` |
| Previous H | `0b37bb91125172d659d2cea1666ff09bd390acac` |
| Owner choice 05 | `eba5ab922788d5d84472d08a8c438ca0a4a7f27d` |
| C2 | `49617b6ac59df1e27068969a49dbf1feb5d4c309` |
| Reviewed H2 | `b0cb06ec0788505a2be07db9223651f1f72c97a4` |

I verified that chain, H2's sole parent C2, and the administrative allowlist.
C2..H2 changes only 007's row and [report 02](implementation-02.md). C..C2 changes
30 files (+3,601/−116), with a clean whitespace check. Report 01 is identical to H.
Only `host-input.ts` and comments in `identity.ts` changed in Kernel source.
The protected K0 paths, lockfile and Kernel package manifest are unchanged.

I applied AGENTS, 006, 008, 012 and 017 at H2, [review 01](review-01.md),
[brief 02](brief-02.md), [owner choice 05](owner-choice-05.md) and
[design 02](design-02.md) at `6dc89b96fb7587cad2fe4df781abaabf02dbfa5e`.
Decision 6 bounds the review to the correction delta and regression checks. Decisions
1–5 stand. I retained earlier dispositions outside the delta and did not cross shapes
with adverse visibility, powers, stale owners or simultaneous faults.

## Verification and independent reruns

I read `review-02/facts.md` with `git show` from
`origin/antigravity/host-input-01-review-02-facts` at
`937a7a8960a63f710a3342a7efc78bd8b49f13ee`. I reproduced its ancestry, stat, source diff,
protected paths, probe and fault-test blob identities, test membership, probe observations,
both recovery drift edits and mutant results. I inspected the verification payload directly.

[Packet verify 49264078392](https://github.com/ArrokothI/arrokothi/actions/runs/49264078392)
has workflow head H2. The artifact's run record gives revision and checkout C2, Linux
x86_64, Node v26.10.0, npm 11.19.1, Python 3.13.18, exit 0. I matched the ZIP to GitHub's
digest and checked the [spec](verification.json) and payload hashes.

| Evidence | SHA-256 |
|---|---|
| Artifact 16753201978 ZIP | `53e5ac7681153a1a248a7298b485f3f1e9b0c5c83b42e26ef1cebf63adf1be65` |
| verify.json | `533332908a309550dd17dc7e304c053cf195f8becac3c075dc1b9f7ff46b873b` |
| verification.json | `69e21fef32216bd5e16c6533fcdb71752599271af9574919ad8c37e53c38e37d` |

- **Inspected at C2.** 24/24 checks passed without reuse, including the advisory gate.
  Adoption mapped 1,549 origins. I compared the five updated preserved entries (one
  unread → refused) and the added unread case. All 321 registered case IDs and 373
  mutation IDs match their kills. The refusal and value-cost runs report 358 and 237
  kills. I used CI for the full packet command, tooling, corpus, full registries and
  unfiltered sweeps.
- **Reran at H2.** With `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin`
  first on PATH, Node v26.10.0, the spec's `host-input-tests` passed 1,058/1,058,
  `host-input-map` 5/5, `npm run typecheck` exited 0, and `npm test` passed
  5,996/5,996 with no skips, cancellations or todos.
- **Registry check.** I recomputed the 17 `host-input.wrong-channel` IDs and checked each
  anchor, clean control, valid finished exit 1 and sole expected assertion target in CI.
  I also applied each edit separately via an in-memory Node load hook and reran the
  schema test. Each failed only its designated entry, including HI-WC-14. The old
  manifest alone still passes 74/74 under that edit.
- **Prior probes.** I ran [shapes](review-01/shapes.mjs) (397 matches, zero foreign
  calls) and [probe](review-01/probe.mjs) in separate processes for `base`, `head`,
  `count`, `guard`, `channel`, `window` and `inspect-window`. Only the two intentional
  window failures exited 1. I additionally compared the choice-01 actor examples
  using B's Kernel sources via Git and H2's sources with the same fixture helpers.

## Findings

Run the [new probe](review-02/probe.mjs) from the repository root with
`R=docs/development/work/HOST-INPUT-01/review-02` and `node "$R/probe.mjs" MODE`.
Each mode runs separately. The control passes 36/36. Surviving edits below concern
the named schema test. I make no claim that they survive every other suite.

### HI-R02-01 · P1 · Two current refusal descriptions still contradict the reader

HI-R01-03, HI-6. `docs/development/002-implemented-kernel-baseline.md:844–845`,
explicitly cited in review 01, still assigns `unsupported_form` at the empty path
to a Proxy prototype without the lookup condition. In `rule`, the valid eight-field
attenuation over a counting Proxy prototype installs at version 1. Omit only
`consent` and the refusal appears at version 0. Both runs have zero traps.
`packages/kernel/src/host-input.ts:721–739` returns the captured descriptor before
walking. Its summary at line 773 should carry the same qualification.

Also, `mental-model/concepts/values.md:223–224` still says a Proxy in a host request
is refused. In review 01's `head`, the Proxy diagnostic enters the hold with zero traps,
as maintained by `C07-diagnostic-proxy`. The corrected paragraph at line 387 and
002:1002–1010 already distinguish these cases. Close by aligning the remaining summaries
with those rules and retaining both pairs of observations. Keep the current answers.

### HI-R02-02 · P1 · A Driver call passes the zero-call assertion

HI-R01-04, decision 2. `implementation-02.md:78–84` and 002:1054–1056 say each case
pins zero Driver calls. `packages/kernel/tests/host-input-schema.test.ts:77–100,363`
observes delivery arrays. The fake at `packages/kernel/tests/harness.ts:361` also
implements `isSafeToReplace`, which leaves both arrays unchanged. The cancellation
callback is absent. In `driver`, the failed takeover copy calls the fixture Driver’s safety
callback with the open Activation before returning the same refusal. An independent
counter rises from **0 to 54**, yet **36/36 pass**. H2 itself makes no such call.

The envelope does detect an early `observeOwn` of `executionId` (mode `executionId`
fails entry 7). The claim about every member needs care. Line 290 omits the optional
`emissions` field at `src/outcome.ts:120`. Mode `emissions` passes 36/36 because
`src/envelope.ts:257` stops at a missing own descriptor before the Proxy prototype
can witness anything. Count all Driver callbacks on the fixture and exercise the full
envelope surface with sensitive controls. The two early observations and the callback
must fail the appropriate generated tests even when the refusal itself is unchanged.

### HI-R02-03 · P1 · The claim of two-way schema drift detection exceeds the binding

HI-R01-04, deviation 1, `implementation-02.md:150–152`. **Ordinary nested member
omissions fail in both directions.** I reran the facts edits in memory. Removing
`request.available.progressCodecs` from the schema or adding the copier-only
`extraNested` both fail the entry 9 twin and the tree comparison. Adding a schema-only
`extraNested` fails entry 9's refusal test and the tree comparison.

**List element positions can disappear silently.** In modes `accounts` and `revisions`,
change only the corresponding `list` to `scalar` at `packages/kernel/src/host-input.ts:926–927`.
Each time 36/36 still pass. The rule cases drop from 54 to 49, losing the Proxy,
hole over getter, accessor element, array-like object and wrong element type for that
list. At `packages/kernel/tests/host-input-schema.test.ts:138–139,273–274,418–419`,
the sample supplies an array regardless of the kind, the generator drops its cases,
and the comparison reduces both kinds to the same leaf. Both lists are correctly
declared and exercised today. The false claim concerns what the binding enforces.
Close by checking the list structure independently of the generator's decision to
emit list cases, keeping both drift controls and stating the precise bound. This
does not require generating production code.

### HI-R02-04 · P1 · The sweep report assigns poison coverage to unwrapped calls

HI-R01-04, deviation 5, `implementation-02.md:166–168`. The reads file correctly
reports zero windows. The claim that the other two tests run the same copiers'
refusals under poison does not hold for policy rules. In
`packages/kernel/tests/sweep/preload.ts:50,87–101,136–148` the coordinator prototype
is wrapped. Neither the Effect facade nor direct host-input exports are wrapped.

I ran the following with [the observation hook](review-02/poison.mjs). It samples
the installed descriptor for `resultingEpoch` inside each copier without invoking it.

```sh
R=docs/development/work/HOST-INPUT-01/review-02
S=packages/kernel/tests/sweep
D=$(mktemp -d)
node "$S/run-poison-sweep.ts" --modes off --files host-input-schema.test.ts --out "$D"
KERNEL_POISON_MODE=count KERNEL_POISON_OUT="$D" KERNEL_POISON_NAMES="$D/names.json" \
  node --import "./$R/poison.mjs" --import "./$S/preload.ts" --test \
  --test-name-pattern='entry (8|18) .*: every schema|R2-rule-tdz' \
  packages/kernel/tests/host-input-schema.test.ts packages/kernel/tests/host-input-cases.test.ts
```

In the schema arms 54/108 takeover copies ran inside windows (entry calls) and
54 outside (direct copies). **0/98 rule copies** ran inside. The TDZ case gave
0/2. Close by correcting the scope in the next report, or demonstrating live windows
for the stated calls. No expansion of the round-one sweep is required.

### HI-R02-05 · P2 · The ordinary dispatch owner's state is missing from the comparison

HI-R01-04, decision 2. `packages/kernel/tests/host-input-schema.test.ts:91–112,364`
claims an owner but compares only public views and pending lists. Mode `owner`
adds a dispatch claim on the refused-key return at `src/effect-mode.ts:137`.
All 36 tests pass while the 14 refusals advance the epoch from 1 through 15.
This starts with the same current owner. No adverse-state matrix is involved.
Compare the fixture's live epoch and owner across refusals, or verify equivalent
unchanged authority. This missing state check adds no independent blocker under
principle 6. The report accurately lists the views it compares.

## Disposition and regression search

| Prior finding | Result at H2 | Independent evidence |
|---|---|---|
| HI-R01-01 | PASS | `copyRuleEntry` checks own keys in order and retains each descriptor. Only an absent member starts a prototype walk. The eight counts and both policy and actor list lengths are one per supplied position. Both own-key error orders, inheritance before content and the contained failure pass. Replacing just the copier with C's in memory fails 8/26 read tests. |
| HI-R01-02 | PASS | 002:940–965 and L-58 include P for attempt, rule, consent and withdrawal, S for actors including inspection. At depths 0/1/32 the empty keys cost 2/4/66, consent 4/8/132 and the empty rule 0/8/256 descriptor queries plus one key enumeration. The two scalar policy controls do no chain work. |
| HI-R01-03 | FAIL | The revised lookup, dense-list, byte, scalar, dispatch-options and rule-exception distinctions hold in the central description and twins. HI-R02-01 remains in the dependent descriptions. |
| HI-R01-04 | FAIL | I counted 862 adverse cases and 129 twins over 17 entries. Entry 14 has 40 adverse cases, both rule lists have five list-specific shapes each, and entry 7 catches the early execution ID read. C07-first-member selects inherited namespace before the Proxy scopes list. All channel mutations die. HI-R02-02 through -05 delimit the remaining evidence. |
| HI-R01-05 | PASS | All 14 choice-01 entries reconcile with their examples. B threw on both numeric namespaces, matched scope `a` by character, accepted unused and own-undefined powers, and recorded withdrawer 7. H2 refuses these. Plain odd strings and the extra caller-only `approveScopes` example keep their outcomes. The hidden/missing controls use plain lone surrogates and exact unknown-destination answers, separate getter refusals and the Runtime getter arm. CS-NS observes follow-up attempts, with no nested replay. Inherited accounts points to the admission manifest. |
| HI-R01-06 | DEFERRED | Decision 4 retains the split witnesses. Each window edit failed exactly three arms with 48 passing. The post-copy read fails recovery-ambient and the inspection read fails review 11. |
| HI-R01-07 | PASS | Both searches use the resolved declaration in `zone-analysis.ts:2481–2488,2521–2531`. MF-9 and the original shadow hit R2 and R1 with zero type errors. MF-9a is clean. The identifier and basename limits remain as reported. |

I also varied absence versus non-enumerable own `undefined` at each of the eight
rule members. All 16 presence bits matched. Absent optional constraints remained
admissible on the otherwise complete attenuation. Present undefined lists gave
`invalid_list`, and undefined consent gave `invalid_consent`. The TDZ query still
escapes inspection and is contained on rule addition. The all-own caller and
diagnostic examples ran zero traps. The interceptor example stays outside the guarantee as L-60 records. The takeover probe kept A/A, epochs 1 and 2 and distinct grants.

**No loss of round-one poison coverage found.** Sweep code, exclusions, file
isolation and the fault pin are unchanged. I compared the derived names, retaining
all 552 from C and adding 19. The timeout rose from 2,400 to 3,600 seconds with
the same command. One initial view still has a comparison after every case, and
the call baseline refreshes after each observation. Locally the reads file passed
26/26 in all four modes with zero windows, isolated to its marked module graph.
The cases and schema files passed 110/110 in both off and count modes, 5,150
windows with every count probe live and zero zone firings. CI had 2,836 passes
per mode, 24,063 windows per mode, zero zone firings and 1,845 seconds summed
over the four modes. The fault run covered 67/67 exits, 104 scenarios and 30,858
runs without a violation. HI-R02-04 concerns the attribution of those observations.

| Criterion | Result | Reason |
|---|---|---|
| HI-1 | PASS | Single capture, presence, frozen handoff and reflected entry inventory hold. |
| HI-2 | FAIL | The refusal answers hold in this search. The required zero-call evidence fails HI-R02-02. |
| HI-3 | PASS | All twelve maintained consent and withdrawal arms still distinguish ordinary, constructor, getter, inherited and Proxy shapes. |
| HI-4 | PASS | Map and hidden-identity comparisons restored. No unauthorized plain-data delta found. |
| HI-5 | PASS | Symbol check, negative fixtures and legal alias distinguish the prior escape within decision 3. |
| HI-6 | FAIL | HI-R02-01 and the zero-call description in 002. |

For HI01-CHK, 01–06 and 08–09 pass within the bounded delta, including the
corrected 03 and 04. The generated evidence fails 07 and current records fail 10. I did not repeat the earlier full SDK, wrapper or historical
corpus reviews. No Runtime, Driver, deployment or public API change is requested.

## Root cause and handoff

**Yes, the second CHANGES REQUIRED triggers [006](../../006-development-process.md#stop-and-redesign).**
The same refusal evidence and records were corrected after review 01. The recurring
mechanism is that the advertised guarantee is broader than the observable used to
verify it. A copied key tree loses element kinds, delivery arrays lose other callbacks,
and suite totals lose the boundary of each poison window. A corrected central rule
also left two summaries behind. The previous searches varied returned answers and
member names. They did not vary a list's kind, introduce a call with the same answer,
or observe poison at the copier itself.

The owner can redesign the evidence with a new note and check, retaining one ordinary
state and adding independent controls for each claimed observation. That costs fixture
and registry maintenance. A narrower, finishable claim would cost less but must
identify the unobserved paths and still meet the required contract. A split or an
explicit recorded limit can move optional tooling work out, at the cost of carrying
that limit forward. None permits a contradictory current description.

[Brief 03](brief-03.md) is held for that decision. No patch round, integration or
successor release is authorized by this review. Leave 007 transcription to the owner.

CHANGES REQUIRED
