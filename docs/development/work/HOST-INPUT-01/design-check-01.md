# HOST-INPUT-01 design check 01

**APPROVED WITH REQUIRED CHANGES** under [K2.2 release 02, decision 3](../K2.2/release-02.md).
The entry snapshot can enforce the owner's rule for ordinary in-process data. All six criteria
have finite checks. The build must address the findings below and independent review must
verify them. This verdict checks the design only.

- Checked `origin/claude/host-input-01` at `830fc7aa3af4bbdc605aa0bc1b14ec9e7f8e50a5`.
  The entire diff from `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` adds
  [design 01](design-01.md) and [owner choice 01](owner-choice-01.md). Source and tests match the base.
- Codex GPT-6 design checker, 2026-12-13, local Git and shell, Node v26.10.0 from the requested
  installation. No implementation role, delegation, extra clone or planner directory access.
- [Release 01](release-01.md) selects B. Choice 01 selects **(c)** for caller and approver
  types, superseding the marker and character scan throughout the note. The deferred caller
  handle is a separate decision. This is a Kernel ingress change. Authentication remains with
  the host. Driver safety, Runtime Outcome capture and physical isolation keep their owners.

## Closure under the [brief](brief-01.md)

PASS here means a route to closure exists under [006](../../006-development-process.md)
and [012](../../012-review-methods.md). No implementation has been accepted.

| ID | Design check | What closes it |
|---|---|---|
| HI-1 | PASS with changes | Bidirectional entry and parameter inventory, first-copy check, branded private signatures and negative assignments. Include the rule and nested inputs. See 01–04, 06. |
| HI-2 | PASS with changes | Direct core and facade rows per position, exact first answer, zero calls and no state or counter movement. See 01–03, 05, 07. |
| HI-3 | PASS | Commit all 12 expected observations before the runner. Start each consent and withdrawal from an eligible pending Effect. Check the actual record and actor on success and the complete refusal on failure. |
| HI-4 | PASS with changes | Packet verify at C, exact base comparison and bounded review of all mapped hunks, supported by the callback and content cases below. See 02, 05–09. |
| HI-5 | PASS with changes | One checked path from each host parameter to its copier, isolated negative fixtures and mapped mutation evidence. See 03–05. |
| HI-6 | PASS with changes | Check the finite list of current claims in 01, 05 and 10 against the resulting source, tests and decision links. |

## Entry and read audit

Line numbers below are at the base. Bare numbers refer to
[`coordinator.ts`](../../../../packages/kernel/src/coordinator.ts). I compared the declarations,
bodies and runtime names and arities. All **13 coordinator methods and 9 facade methods** in §1
are present, with the right positional arguments. Three take no input. Construction is excluded.
The table's main call sites check out, subject to the corrections below.

- `createExecution` reads scope at 1136, visibility at 1145, key at 1154, content at 1156
  through 959–994 and 903–906, and namespace **twice** at 1168 and 1213. `submitInput` reads
  destination at 1282, visibility at 1284, key and content at 1293–1295 and namespace at 1307.
- `dispatch`, `redeliver`, `inspect` and `inspectEffects` pass the positional ID to visibility
  at 1425, 1587, 1633 and 2984. Options gate and bound are at 1441–1442.
  `visibleExecutions` delegates at 1650 to `state.ts:684–696`. Shared lookup at 2855–2859
  scans even on a miss. `identity.ts:211–212` rereads `caller.scopes` for length and indexing.
- `submitOutcome` observes the Runtime destination at 1693, checks visibility at 1695,
  captures at 1702–1713, can read the clock at 1721, compares the grant at 1853 and passes
  the caller at 1965 to the two hold-ending reads at 2718 and 2733.
- Takeover, recovery and protocol failure check visibility and power at 1999–2001,
  2189–2191 and 2285–2287. Attempt reads at 2005 and 2291 reach `outcome.ts:1038–1039`.
  Diagnostic and fallback are at 2292–2293. The namespace reads at 2136, 2230, 2246 and
  2326 are real. Recovery list detail follows in 02. `cancelExecution` reads at 2483–2492.
  Power helpers use 2874, 2887 and the complete length/index loops at 560–565, 577–582
  and 592–597. `fireTimer` reads exactly the three named fields at 2395–2397.
- [Facade](../../../../packages/kernel/src/effect-mode.ts) lines 68–87 and 114–124 give the
  signatures and lambdas. 513–525 declares the bridge, **1052–1066** forwards. Attempt
  reads mode at 3216, key at 3217–3218 and checks ownership at 3219 via 3009–3011.
  Consent reads at 3092–3104 and withdrawal at 3141–3151 match §1. Rule details follow in 03.
  `pendingTimers`, `pendingEffects` and `claimDispatch` take nothing. Grant and dispatcher
  identity comparisons need no member copy.
- SDK literals at `application.ts:93–99,243,304`, both reports at
  `legacy-bridge/driver.ts:701,731` and timer forwarding at `host.ts:82` fit. No SDK caller
  migration found. The test binding is a separate producer.

## Required findings

### HI01-CHK-01 · P1 · Check the holder before the gate and bound the no-code claim

A callable Proxy as dispatch options fails the object gate. A revoked Proxy or a Proxy over
an array at `request.available` can fail `isRecordLike` (`outcome.ts:292–299`) before §2.3
ever reaches its record check. A hidden destination would then win. Test every record slot
for a Proxy **before** its usual gate, including callable `initialInput`. Test each prototype
before asking it for a descriptor or its next prototype. With `Object.create(new Proxy({}, h))`
`isProxy` returns false on the outer object. Walking one step too far runs `h.getPrototypeOf`.

For ordinary records the captured operations work. Use `own-array.ts:87–126` to distinguish
an accessor, including a setter alone, from data with value `undefined`. Respect own shadowing,
stop before the four ambient roots, and refuse inherited declared fields. For arrays inspect
own length and every own index, never iterate or substitute an inherited index. A hole above
a counting prototype getter must refuse with zero reads. A dense non-Proxy array needs no
prototype lookup under HI-2. Test a Proxy prototype there too. Capture any marker WeakSet
operations at load.

The exception in §6 needs precise wording. This reproduces the probe on the pinned Node.

```js
import vm from "node:vm"
import { types } from "node:util"
let hits = 0
const sandbox = new Proxy({ namespace: "x" }, {
  getOwnPropertyDescriptor(t, p) { hits++; return Reflect.getOwnPropertyDescriptor(t, p) }
})
const g = vm.runInContext("this", vm.createContext(sandbox))
hits = 0
const proxy = types.isProxy(g)
Reflect.getOwnPropertyDescriptor(g, "namespace")
console.log(proxy, hits)
```

The test returned false and the query caused two trap calls. A trap could submit input,
and a successful descriptor can
even let the outer call proceed. Delete “Either way, nothing is recorded.” Limit the guarantee
to ordinary reflection, including on prototypes. Record interceptors and exceptional
descriptor queries explicitly under [017](../../017-known-limitations.md) with trigger and
owner. L-05 currently covers only the wrapper. Preserve the existing contained rule-reader
failure at `admission.ts:223–225`. This cooperative boundary cannot promise containment.

### HI01-CHK-02 · P1 · Preserve the original shape and absence of nested requests

`available: []` gives one `available unsupported_form` on the base. Replacing it with an
object marker and running the old record gate gives the three missing-field errors of
`available: {}` instead. I observed both base answers. Likewise a function at `initialInput`
fails 986 but an object marker passes. Preserve the original gate result explicitly.

Name all three `CodeAvailability` roots (`outcome.ts:1008–1017,1079–1090`).
`definitionRevisions`, `runtimeContractRevisions` and `progressCodecs` are byte inputs.
Their decoded lists are checked at 1047–1065 and scanned at 1099–1104 via 2210–2212.
`acceptRoot` at 278–283 treats `undefined` as `missing_field`. Unconditional
`copyByteInput(undefined, …)` yields `unsupported_form`. Keep that distinction and the
different create/input diagnostics. Check all three omissions and multiple bad roots together.

`canonical-bytes.ts:57–69` copies internal slots without host iteration but returns a mutable
success object and buffer. Freezing a nonempty Uint8Array threw on this Node. Keep the bytes
private behind a frozen representation or parse to the existing owned representation and
defer applying issues until today's content check. No second host copy, exposed mutable
buffer or early content refusal. Keep `byte-consumers.test.ts` mutation, transfer and replay
checks and add a direct ownership check for the intermediate copy.

### HI01-CHK-03 · P1 · Complete policy ingestion and scalar handling at the facade

An ordinary valid rule has each supplied declared property queried twice. In
[`admission.ts`](../../../../packages/kernel/src/admission.ts), 167–174 examines every own
key through 138–143, then 176–203 queries `ruleId`, `contract`, `scope`, `kind`, `operation`,
`accounts`, `revisions` and `consent` again. Both lists use 146–156 for length and elements.
A rule inheriting only `accounts` can currently install an unconstrained allow. §2.2 lacks
the copied rule and §2.3 lists only caller arrays.

Snapshot each descriptor once at the facade, keep presence, and pass only the branded,
frozen rule to the bridge and 3031–3035. Preserve unknown-key checks and plain error order.
For example an extra own key plus invalid `kind` currently gives `unknown_member` first.
Resolve §2.4 versus §4 explicitly for lists. `PG-SHAPE.accounts-proxy` expects
`invalid_list @accounts`, whereas applying the table's general Proxy code changes it to
`unsupported_form`. Pin both list paths, holes, accessor elements, Proxy lists and mixed
shape/content failures. Keep the existing list code where §4 promises it.

`removePolicyRule` at 3055–3056 and `inspectPolicy` at 3075 both call `isIdentityText`
(602). Inspection of a lone surrogate threw `RangeError` in my probe. “Type check only”
is inaccurate. Give these scalars explicit copy sites and keep both failure channels.
Mapping a non-string scope to `""` would inspect a valid scope. Reserve that sentinel for
positional Execution IDs.

### HI01-CHK-04 · P1 · Make the brand and late-read fixtures discriminate

With TypeScript 5.9.3 and the repository's strict and optional-field settings I tested this reduced fixture without a brand.
It still compiled with zero diagnostics.

```ts
type Host = { namespace: string, scopes: readonly string[], controlScopes?: readonly string[] }
type Broken = { namespace: string, scopes: readonly string[], controlScopes: readonly string[] | undefined }
declare const host: Host
// @ts-expect-error
const x: Broken = host
// @ts-expect-error
const y: Broken = { namespace: "a", scopes: [] }
```

The missing required field explains both errors. Use a complete brandless twin per copied
shape, including nested copies, a positive control and a brand-removal mutant that makes the
directive unused. Check the actual private parameter types, including `InputContent`,
`CodeAvailability`, rules, the bridge and its lambdas. R3 misses widening a parameter to
`unknown`, already the type at 3031, 3091 and 3140. Also, a symbol intersection survives
`{ ...snapshot, scopes: host.scopes }` in TypeScript. Enforce actual construction and
handoff sites within the declared boundary. A brand alone cannot prove ownership.

- MF-1 must read the original parameter. Under §2.1 `caller.namespace` is a legal copied
  read. Test both original caller and approver, a key, and a legal copied read. Require the
  right rule independently for each edit. MF-2 moving `#visible` above its locals can fail
  compilation alone. Use a valid early state read. MF-4 should cast an unrelated value so
  R1 cannot mask a missing R4. Keep MF-3 and test widening as well.
- Match parameter symbols including captured and shorthand references, and actual copier
  bindings. Require simple parameters and an unconditional prefix. A default such as
  `key = hostCaller.namespace` runs before the body, outside R1–R2 as written. Check source
  parameter roles and counts too. Adding a trailing default or a symbol method evades
  `.length` or `Object.keys`. `sweep/preload.ts:95–113` wraps methods in rest functions of
  length zero. Check true arity on the unwrapped surface.
- Keep the exported `mayReachScope` host exception local. It still scans a string by
  character when called directly. Bind 1145, 2858 and `state.ts:693` to the copied path
  and verify all three use the same full scan, including the missing-ID sentinel. A helper
  test alone stays green if `#visible` starts skipping misses. Keep `effectModeAccess()`
  internal and check its sole consumer. The erased brand cannot police direct JavaScript
  imports of this internal bridge. Bound the claim as in 012 and L-11.

Retiring ABL-B15/B16 is justified once this holds. The actual edit in
`admission-ablation.test.ts:68–71,156–167` moves **both** namespace and basis after decisions.
With a frozen copy and no intervening callback those moves are equivalent. Map both actors
to actual late-host-read failures and the retained zero-call rows.

### HI01-CHK-05 · P1 · Pin the entry instant across remaining callbacks

I created and dispatched in scope `a`, established a protocol-failure hold with
`reportProtocolFailure` at epoch 1, then requested takeover with the same plain actor.
`isSafeToReplace` assigned `actor.namespace = "B"` and returned true. Starting from
`"A"`, base history was `entered A`, `cleared_by_takeover B`. The second read at 2136
runs only when clearing that hold, after lookup and invocation at 2037–2038 and revalidation
starting at 2055. A takeover with no hold misses the bug.

The released snapshot requires **A** in both records. Add this schedule and a mutation of
the request during the callback. Keep DEC-19's competing decisions and assert the epoch,
grant, deliveries and receipt. Also test a Runtime `executionId` getter changing the caller's
scopes before 1695 (clearing them yielded `unknown_destination` on the base) and a later
getter or clock changing namespace before both Outcome history writes. Use a valid grant,
hold and independently authorized inspector. Test later mutation against
`state.ts:556–557,1994,2032` as well as repeated consent and withdrawal. `inspection.ts:140,300` are type
declarations. Only paths actually writing attribution can retain it.

§3's claim that moving reads cannot be observed is too broad. Distinguish stable plain
inputs from a callback rewriting them mid-call. Record these before/after observations
explicitly as consequences of release B. Preserve every existing plain oracle. If an
existing plain expectation needs changing, the brief's owner stop still applies.

### HI01-CHK-06 · P2 · Preserve real types and roles in the binding facade

`Object.create(Array.prototype)` is not an array. Eager conversion that recreates
`available: []` that way defeats the test in 02. Reusing an engine descriptor directly
in `defineProperty` can read inherited descriptor fields during the poison catalog.
Preserve array and callable gates, prototype, non-enumerable own fields and accessor
descriptors with safe descriptors. Pass Proxies through before inspecting them. Exercise
the core directly as well as through `binding-facade.ts:56–115`.

In particular `poison-catalog.test.ts:157` supplies a Proxy **live root** under
`available.definitionRevisions`. Eager `root()` would fail the wrapper precondition before
the core. A Proxy in a byte position is a content issue under §2.3. Separate wrapper
refusal, direct core byte failure and a Proxy **holder** refusal. Keep the Outcome adapter
lazy. Map each conversion and compare full old and new observations.

### HI01-CHK-07 · P1 · Prove the first answer and no recording, including choice (c)

The proposed order works. For all 13 Result entries use the equivalent of 2945
(`malformed_value`, position 0, null ID), also from the facade where `#refusal` is private.
Keep the TypeError for listing, 2408 for timers, `unknown_effect` before stale ownership for
a forbidden attempt key and the rule channel in 03. Plain malformed content still follows
its old order. Check the caller before **any** Runtime observation at 1693.

An implementation checking visibility first passes §3's eligible-only cases. Repeat with
hidden and missing targets, insufficient powers, a stale owner and multiple faults. Assert
identical complete refusals for the same bad shape, first path in declared order, zero Runtime,
clock, Driver and port calls and no recording. A version-only increment or consumed next
position passes the proposed view comparisons. Execution views omit those counters.
Use the tracked reader pattern at `admission-runs.ts:386–400,442–451` or subsequent
acceptance and refusal probes, plus owner and policy checks where applicable.

Exercise missing and non-string namespace, missing scopes, `scopes: "admin"` against
`"a"`, non-string elements and every optional list, even an unused power. For example,
`inspect` with own `cancelScopes: undefined` has a **present** non-list under choice 01.
Check presence before filling absent fields. The project sets `exactOptionalPropertyTypes`
to false and permits that spelling, so document it. Check `approveScopes` on the Approver shape.
Require the chosen path and `not a string` or `not a list of strings`. Keep empty lists,
duplicates and string content including lone surrogates free of new content checks. I
reproduced both namespace TypeErrors and the character match on the base. Map all three.

Clarify §2.3's scalar exception. With a valid attempt and `diagnostic: new Proxy({}, {})`,
the base **entered a hold** with zero traps (2292–2326). The claim that every marker
is later refused is false. Preserve the existing fallback for inert non-text diagnostics
under choice 01's request-validator rule. Distinguish such leaves from forbidden holders
and list shapes. Pin this case and the recorded scalar refusals at
`activation-identity.test.ts:191–205`. `dispatch.test.ts:1297–1311` tests Driver failure
reasons. Check a function bound directly for the base's “received function”.

### HI01-CHK-08 · P1 · Give copy refusals their own fault-oracle answer

The base `faultKit(...).SCENARIOS` has **100** rows, 80 in the four named controls and
20 in Effect mode. A takeover request with an accessor should now yield an unnamed
`malformed_value`. The existing unnamed reference comes from inspecting a missing ID
(`sweep/fault-scenarios.ts:526–530`) and is always `unknown_destination`.
`sweep/fault-oracle.ts:552–562,919–922,1093` compares against that value or expects a
recorded refusal. The legal injected throw before decision does not cover a normal return.

Add a distinct expected answer with exact reason, ID, position and no-call state for each
new return. Test wrong classification, position or changed state as negative controls.
Keep all original scenarios and distinguish exit anchors. Check facade refusal returns
directly since the exit walker at 410–447 follows coordinator methods.

### HI01-CHK-09 · P2 · Reconcile the test map with the actual guards

Renaming `caller` to `hostCaller` alone fails `effects-surface.test.ts:80–83` because
`surface-declarations.ts:70–84` includes parameter names in `surface-b.json`. Prefer
keeping public names and renaming copied locals. Remap the exact scan anchors at
`control-commits.test.ts:565–566`, `ambient-reads.test.ts:138–166` and `zone-inventory.ts`.
The proposed file guard otherwise rejects its own necessary edits.

A refusal-only port of `refusal-diagnostics-fixture.ts:48–70` never exercises large
control identity diagnostics. Likewise `whole-view-ambient.test.ts:69–99` would never
install the poison or build the history. Keep plain counterparts with the pollution
installed before entry and preserve applicable observations in recovery, creation,
ingress and dispatch. Use a clean actor for setup at `host-members.test.ts:222–227`.
Map the B-02 `controls.mjs:125–146` power getters and namespace/revoke too. The eight
CS-NS and fifteen K rows alone omit these schedules. Preserve WD-LATE, CI-PRESENCE,
AD-RETIRED and RV-PAIR.

Bound the hunk review to **all** changed test helpers, runners, manifests, oracles and
fixtures, including moved/deleted rows and golden files outside `packages/kernel/tests`.
An edit to `admission-runs.ts` could otherwise replace an observation with a constant
without touching an expected row or a mapped `.test.ts`.

### HI01-CHK-10 · P2 · Reconcile the current contracts and work bounds

The DEC-8 and KC1-DEC-6 conflicts are real but distinct. [Correction DEC-8](../K1.2-correction-01/contract.md)
at lines 266–284 allows ordinary required caller reads and host-chain optional powers.
Request envelopes already use own observation (`envelope.ts:224–266`). Inheritance
formerly meant missing and own getters could run. Preserve single observation, ambient
stops and the Runtime exception. [K1.2 DEC-19](../K1.2/contract.md) at 441–451 remains
binding. The late read in 05 undermines its no-reentry premise in the base.

For example a stale dispatcher with a Proxy key currently gets `stale_dispatcher`.
The new first refusal removes foreign point K and changes that answer. Update
[002](../../002-implemented-kernel-baseline.md) at 176–177, 302 onward, 431–469,
562 onward and 811–869, including K1.3's cancel power, consent and withdrawal order.
Keep both dispatch fences on valid keys. At 918–939 merely redefining S misses
`attemptEffect` and `addPolicyRule`, whose bounds contain no S. Either can now traverse
an arbitrarily deep prototype chain at fixed other sizes. Include that work in both
bounds and L-58. The admission count correction is right (240 at base).

Update [values](../../../../mental-model/concepts/values.md) 218–225 and 385–390,
[sources](../../../../mental-model/sources.md) 70 and qualify the BINDING-01 text in
[roadmap](../../../../mental-model/roadmap.md) 125. Separate host copy, deferred content
validation and unchanged Runtime and wrapper observation in L-09. The authority link in
§6 should target [mechanisms/authority](../../../../mental-model/mechanisms/authority.md).
Trusted ingress precedes copying. Shape refusal discloses no Execution fact. Scope still
precedes protected lookup and diagnostics. Keep the observation-time byte validation in
[`execution-cycle.md`](../../../../mental-model/mechanisms/execution-cycle.md) 89–99 for
Runtime Outcomes. Record the deferred handle and callback limits
as released. L-53 confirms there is currently no policy port. Keep the actual contract,
adapter, clock and Driver calls distinct. No new 017 entry for ill-typed actors.

## Verification scope

I inspected the pinned diff and traced the entries, shared readers, stored views, SDK
producers and affected test families above. I ran the reflection, compiler and behavioral
probes described here. The following selection runs from the repository root in zsh.

```sh
export PATH="$HOME/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin:$PATH"
node --test --test-reporter=tap packages/kernel/tests/{takeover-reentrancy,host-members,origin-regressions,receipts,effects-surface,byte-consumers,fault-oracle}.test.ts
```

471 passed, zero failed, cancelled, skipped or todo. Packet verify, full sweeps and
mutation kills belong to the build candidate. This check introduced no third-party material.
