# Design 01 — HOST-INPUT-01 (copy host inputs at entry)

Written 2026-12-13 by the implementer (Claude Code desktop, `claude-opus-5-5`) on `claude/host-input-01`,
from base `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` (main after PR #85). No code exists yet. The note
answers [brief 01](brief-01.md) under [release 01](release-01.md), which govern it. Line references are
to the base. `src/` means `packages/kernel/src/` and `tests/` means `packages/kernel/tests/`.

**Summary.** A new module, `src/host-input.ts`, holds one copy function per host input type. Each public
entry of `ExecutionCoordinator` and of the Effect-mode facade calls these functions first, before any
state read or decision. A copy function reads each declared member through its own property descriptor,
so it never calls a getter and never triggers a trap. It builds a frozen Kernel record that owns every
declared field, and it refuses an accessor, an inherited member or a Proxy at any record or list
position. Every private helper takes only the copied types. These types carry a brand that host types
lack, so TypeScript rejects passing a host object to a helper. A static rule then forbids every other
use of a host parameter. Driver objects, `CoordinatorOptions`, the Effect configuration and ports keep
DEC-8. Plain-data inputs give the same answers as before.

## 1. Brief questions

**Q1. Public entries, their host inputs, and where each input is read today.** The entries are the 13 own
methods of `ExecutionCoordinator.prototype` (excluding the constructor) and the 9 keys of the facade that
`createTestEffectCoordinator` returns (`src/effect-mode.ts:114-124`). Every facade key forwards to a
private method through `EffectAccess` (`src/coordinator.ts:513-527`).

| # | Entry | Host inputs | Read today |
|---|---|---|---|
| 1 | `createExecution(caller, request)` `coordinator.ts:1123` | caller `scopes`, `namespace`; request `scope`, `creationKey`, `definitionRevision`, `runtimeContractRevision`, `progressCodec`, `authorityContext` (byte root), `initialInput` {`kind`, `payload` (byte root), `subscriptionClass`}, `executionDeadline` | `scope` 1136, `mayReachScope` 1145 (`identity.ts:211-212`), `creationKey` 1154, content via `acceptCreationContent` 1156 (959-961, 979, 981, 994, and `initialInput` via 903-906), `namespace` 1168 and 1213 |
| 2 | `submitInput(caller, request)` 1277 | caller `scopes`, `namespace`; request `destination`, `requestKey`, `kind`, `payload` (byte root), `subscriptionClass` | `destination` 1282, `#visible` 1284 (2858), `requestKey` 1293, content 1295 (903-906), `namespace` 1307 |
| 3 | `dispatch(caller, executionId, options)` 1424 | caller `scopes`; `executionId` (scalar); options `bound` | `#visible` 1425; `bound` 1442, read only when `options` is a non-null object |
| 4 | `redeliver(caller, executionId)` 1586 | caller `scopes`; `executionId` | `#visible` 1587 |
| 5 | `inspect(caller, executionId)` 1632 | caller `scopes`; `executionId` | `#visible` 1633 |
| 6 | `visibleExecutions(caller)` 1649 | caller `scopes` | `state.ts:684-693`, once per Execution |
| 7 | `submitOutcome(caller, envelope, submission)` 1688 | caller `scopes`, `namespace`. Out of scope: the envelope, which is a Runtime envelope, and `submission`, which is a Kernel capability compared by identity | `#visible` 1695; `namespace` in `#accept` 2718 and 2733; `submission` 1853 |
| 8 | `requestTakeover(caller, executionId, request)` 1998 | caller `scopes`, `controlScopes`, `namespace`; request `activationId`, `writerEpoch` | `#visible` 1999; `#requireControl` 2001 (`mayControlScope` 560, via `hostMember`); `captureAttempt` 2005 (`outcome.ts:1038-1039`); `namespace` 2136, after the Driver's `isSafeToReplace` at 2037 |
| 9 | `recoverExecution(caller, executionId, request)` 2188 | caller `scopes`, `controlScopes`, `namespace`; request `activationId`, `available` {three byte-root lists} | `#visible` 2189; `#requireControl` 2191; `captureRecovery` 2195 (`outcome.ts:1079`, 1081, then `captureTextList` 1048); `namespace` 2230 and 2246 |
| 10 | `reportProtocolFailure(caller, executionId, report)` 2284 | caller `scopes`, `controlScopes`, `namespace`; report `activationId`, `writerEpoch`, `diagnostic` | `#visible` 2285; `#requireControl` 2287; `captureAttempt` 2291; `diagnostic` 2292; `namespace` 2326 |
| 11 | `pendingTimers()` 2354 | none | — |
| 12 | `fireTimer(key)` 2394 | key `executionId`, `kind`, `generation` | 2395-2397 |
| 13 | `cancelExecution(caller, executionId)` 2482 | caller `scopes`, `cancelScopes`, `namespace` | `#visible` 2483; `#requireCancel` 2485 (`mayCancelScope` 577); `namespace` 2492 |
| 14 | facade `inspectEffects(caller, executionId)` → `#inspectEffects` 2983 | caller `scopes` | `#visible` 2984 |
| 15 | facade `pendingEffects()` 2993 | none | — |
| 16 | facade `attemptEffect(owner, key)` → `#attemptEffect` 3215 | key `executionId`, `effectId`. Out of scope: `owner`, a Kernel capability compared by identity (`#currentOwner` 3009) | key 3217-3218, read before the owner check at 3219 |
| 17 | facade `claimDispatch()` 3018 | none | — |
| 18 | facade `addPolicyRule(rule)` → 3031 | the rule (already copied by `readPolicyRule`) | `admission.ts:163-226` |
| 19 | facade `removePolicyRule(scope, ruleId)` 3054 | two scalars | `isIdentityText` only; no member read |
| 20 | facade `inspectPolicy(scope)` 3074 | one scalar | type check only |
| 21 | facade `decideConsent(approver, request)` → 3091 | approver `scopes`, `approveScopes`, `namespace`; request `executionId`, `effectId`, `contract`, `decision` | request 3092-3095; `#visible` 3097; `mayApproveScope` 3102 (592); `namespace` 3104 |
| 22 | facade `withdrawEffect(caller, key)` → 3140 | caller `scopes`, `cancelScopes`, `namespace`; key `executionId`, `effectId` | key 3141-3142; `#visible` 3144; `mayCancelScope` 3149; `namespace` 3151 |

Out of scope: construction (`new ExecutionCoordinator(options)` at 1079 and `createTestEffectCoordinator`'s
configuration). The exported helper `mayReachScope(caller, scope)` (`identity.ts:209`) reads a host
caller, but it is a stateless function for hosts and holds no Kernel state (§2.2).

**Q2. The refusal for a forbidden shape, and its place in each entry's precedence.** See §2.4. The
refusal is the first answer of every entry. It depends only on the arguments, so it is identical
whether the named Execution is visible, hidden or missing.

**Q3. Tests that use an accessor, an inherited member or a Proxy input.** See §4.

**Q4. How the copied types keep private code away from host objects, and the failing fixture.** See §2.2
and HI-1 and HI-5 in §3.

**Q5. Does the SDK or any example pass a non-plain caller?** No.
- `packages/sdk/src/application.ts:93-99` defines `HOST_CALLER` and `CONTROL_CALLER` as `Object.freeze`
  literals with frozen arrays. Its requests are object literals with `Uint8Array` payloads (243, 304).
- `legacy-bridge/driver.ts:731` passes a literal report.
- `host.ts:82` passes `fireTimer` the timer records the Kernel built.
- No guide or example passes a caller to the Kernel.

The one non-plain producer is test infrastructure. `tests/binding-facade.ts` wraps create, input and
recovery requests in Proxies (`envelope`, lines 69-92). §4.1 covers it.

## 2. Mechanism: the entry copy

### 2.1 Where the copy sits

Each public method renames its host parameters to `hostCaller` and `hostRequest` (or `hostKey` or
`hostOptions`). Its first statements copy them into locals that keep the old names, `caller` and
`request`. A refused copy returns at once. The rest of each body stays almost unchanged, so three things
keep working:
- the DEC-9 fault-sweep exit anchors (`tests/sweep/fault-scenarios.ts` names exits by method plus a
  snippet);
- the K2.2b ablation anchors;
- the `checkPlanner` configuration.

Facade entries copy inside the `effect-mode.ts` lambdas. `EffectAccess` and the private Effect methods
then take copied types. Nothing is copied for a Kernel capability (`SubmissionGrant`, `DispatchOwner`),
because the Kernel compares those by identity and never reads their members. The `submitOutcome`
envelope is not copied either, because it keeps its own capture rules.

A positional `executionId` copies to itself when it is a string and to `""` otherwise. `""` names no
Execution, so the answer is the same `unknown_destination` as today, and no host object reaches
`#visible`.

### 2.2 Copied types, and how private code is kept from host objects

`src/host-input.ts` declares one branded type per input. The brand is an intersection with a property
keyed by a non-exported `unique symbol`. The types are:

| Copied type | From | Fields (all owned, `undefined` when absent) |
|---|---|---|
| `CopiedCaller` | `AuthenticatedCaller` | `namespace`, `scopes`, `controlScopes`, `cancelScopes` |
| `CopiedApprover` | `Approver` | the caller fields plus `approveScopes` |
| `CopiedCreateRequest` | `CreateExecutionRequest` | `creationKey`, `scope`, `definitionRevision`, `runtimeContractRevision`, `progressCodec`, `authorityContext` (copied bytes), `initialInput` (a `CopiedInputContent` or a scalar copy), `executionDeadline` |
| `CopiedInputRequest` and `CopiedInputContent` | `SubmitInputRequest` and `InputContent` | `destination`, `requestKey`, `kind`, `payload` (copied bytes), `subscriptionClass` |
| `CopiedDispatchOptions` | `DispatchOptions` | `bound` |
| `CopiedAttemptRequest` | `TakeoverRequest`, and `ProtocolFailureReport` with `diagnostic` | `activationId`, `writerEpoch` (and `diagnostic`) |
| `CopiedRecoveryRequest` | `RecoveryRequest` | `activationId`, `available` (three copied-bytes lists, or a scalar copy) |
| `CopiedTimerKey` | `TimerKey` | `executionId`, `kind`, `generation` |
| `CopiedEffectKey` | the `attemptEffect` and `withdrawEffect` key | `executionId`, `effectId` |
| `CopiedConsentRequest` | `ConsentRequest` | `executionId`, `effectId`, `contract`, `decision` |

Each value is a frozen object literal that owns every declared field. A copied record therefore never
reaches `Object.prototype` when read, and the readers drop `hostMember`. Today's code makes no use of
the difference between a present `undefined` and an absent member in these inputs. The only `.present`
check outside the policy reader is `outcome.ts:556`, which belongs to the Outcome envelope. So owning
`undefined` for an absent member is behavior-equivalent.

Caller field types stay as the host declares them (`namespace: string` and so on). Request fields are
`unknown`, because their consumers validate them as they do today.

**What keeps private code away from host objects.**
1. Every private helper that reads caller or request members takes a copied type:
   - `#visible`, `#requireControl`, `#requireCancel` and `#accept`;
   - `mayControlScope`, `mayCancelScope` and `mayApproveScope`;
   - `acceptInputContent`, `acceptCreationContent`, `captureAttempt` and `captureRecovery`;
   - `state.visibleExecutionIds`, and the private Effect methods through `EffectAccess`.

   A host type lacks the brand, so TypeScript rejects a host object at every such call.
2. A copied type is still assignable to its host type. A helper declared with a host parameter would
   therefore accept copied values without complaint. Static rule R3 (§3, HI-5) forbids such helpers.
3. Only `host-input.ts` constructs copied values. Static rule R4 forbids casts to a copied type anywhere
   else.

The exported `mayReachScope` keeps its host signature, as the one stated exception. It is a stateless
helper for hosts. Both it and the private `reachesScope(copied, scope)` call one shared full-scan
function, `scanScopes`, so K11-R1-ID-01's no-early-exit scan stays a single piece of code.

**The type fixture that must fail.** `tests/types/host-input-copies.ts` joins the typecheck. For every
copied type it holds an `@ts-expect-error` assignment from the host type and one from an object literal.
It also holds an `@ts-expect-error` call of `state.visibleExecutionIds` with a host caller. If any of
these became assignable, `tsc` would report an unused `@ts-expect-error` and `npm run typecheck` would
fail.

### 2.3 The shared plain-data reader

`host-input.ts` uses three readers for record, list and scalar positions, plus `copyByteInput` for byte
roots. They use only load-time references:
- `Reflect.getOwnPropertyDescriptor`, `Object.getPrototypeOf`, `util.types.isProxy` (as `isProxyValue`)
  and `Array.isArray`;
- the descriptor-field readers in `own-array.ts`, because reading a descriptor's `get` or `value` the
  ordinary way would consult `Object.prototype`;
- `appendOwn` and `Object.freeze`.

Generalizing `readPolicyRule`'s primitives (`admission.ts:163-226`) gives the following design.

**Holders.** Each position keeps today's gate, so a value the gate rejects reaches the same validator as
today:

| Position | Read as a record when | Otherwise |
|---|---|---|
| caller, top-level request, report, timer key, Effect key | an object or a function (as `observeOwn` does today) | every member absent |
| dispatch options | a non-null object (1441) | `bound` absent |
| `initialInput` | a non-null object, arrays included (986) | a scalar copy, so `acceptCreationContent` refuses it as today |
| `available` | record-like (`isRecordLike`) | a scalar copy, so `captureRecovery` refuses it as today |

For a record holder:
1. If the holder is a Proxy, the copy refuses it.
2. The copy walks the holder's prototype chain until it reaches `null` or one of the four load-time
   built-in roots: `Object.prototype`, `Function.prototype`, `Array.prototype` and `String.prototype`.
   These are the prototypes the poison sweep poisons, so ambient pollution still reads as absent, as
   DEC-8 required. A Proxy anywhere on the walk is refused (no trap runs:
   `isProxy` and an ordinary `[[GetPrototypeOf]]` invoke nothing).
3. The copy reads each declared member in declaration order:
   - an own data descriptor gives the value, which the member's position reader then copies;
   - an own accessor is refused;
   - a member found on a prototype below the roots is refused as inherited, whether it is data or an
     accessor;
   - a member found nowhere is absent.

Only declared members are examined. The copy never reads an undeclared member, so an undeclared accessor
cannot run. This is also why HI-3's class instance is accepted: its methods are inherited, but they are
not declared members.

**Lists** (`scopes`, `controlScopes`, `cancelScopes`, `approveScopes`):

| Value | Copy |
|---|---|
| absent, `null` or another primitive | copied as is, so the scan behaves as today (§7.3) |
| a Proxy | refused |
| any other non-array: a plain array-like object, a function, a typed array | refused as "not a list" (HI-2 defines lists as arrays) |
| a non-Proxy array | `length` from its own descriptor, then each index |

For each index of an array:
- a missing index is refused as a hole;
- an accessor element is refused;
- a data element is copied as a scalar.

The array's prototype is never consulted, and the result is a frozen Kernel array.

**Scalars** (text, count and number positions):
- A primitive is copied as is.
- An object or function becomes a frozen Kernel marker. The marker owns two fields:
  - `received`: the description `acceptIdentityText` gives today (`"null"`, `"a Proxy"`, `"array"` or
    the `typeof`);
  - its original `typeof`.

  No member of the value is read. A Proxy at a scalar position is therefore not a copy refusal, and no
  trap runs. The existing validator still refuses it later with today's text. The consumers that describe
  a received value use a helper that recognizes a marker by a membership check in a Kernel-private
  `WeakSet`, which runs no traps. Those consumers are `acceptIdentityText` (`envelope.ts:177`), the
  dispatch bound text (1451), `acceptCount` (`outcome.ts:270`) and any other describing site. The
  existing hostile-scalar tests pin the texts, so a site the build misses fails a test. Those tests are
  `dispatch.test.ts:1297-1311`, `creation.test.ts:962`, 978 and 1004, and `ingress.test.ts:933-935`.

**Byte roots** (`authorityContext`, `payload` and the three `available` lists):
- `copyByteInput` (`canonical-bytes.ts:57-71`) runs at entry. It runs no host code: it checks
  `isUint8Array`, reads the internal slots and copies.
- Its result, the bytes or the issues, is stored in the copied record.
- `acceptCanonicalBytes` and `acceptRoot` split into this copy and the existing `parseOwnedBytes` step,
  which stays where it is today. So byte issues are reported in today's order.

**No catch-all.** The copy has no `try`. A descriptor query that throws escapes before any state read or
decision. Examples are a module-namespace object with a binding in its temporal dead zone, or an injected
fault in the fault sweep. The DEC-9 oracle already accepts this outcome as "threw before the decision,
no-call state" (`sweep/fault-oracle.ts`), so the oracle needs no change.

**Precedence inside the copy.** Arguments are copied left to right. Within each argument, declared
members are copied depth-first in declaration order. The first violation wins.

### 2.4 The refusal, and its place in each entry's precedence

A forbidden shape gets one refusal. The copy returns `{ path, shape }`:
- `path` is built only from declared names and indices, for example `caller.scopes[2]` or
  `request.initialInput.payload`;
- `shape` is one of `an accessor`, `inherited`, `a Proxy`, `has a Proxy prototype`, `not a list` or
  `a list with a hole`.

No host text is ever stringified into the refusal. Each entry gives the refusal through the channel it
already has:

| Entry | Answer | Precedent |
|---|---|---|
| The 13 `Result` entries: 1-5, 7-10, 13, 14, 21, 22 | `err(malformed_value)` with reason `host input <path> is <shape>; the Kernel accepts plain data only`, minted by `#refusal(cls, reason, null)` at position 0 with no Execution ID. It records nothing. | `malformed_value` is documented as "something that is not an acceptable boundary value" (`refusal.ts:17-18`); `#refusal(…, null)` is at 2941 |
| `visibleExecutions` (6) | a `TypeError` with the same text, from a load-time constructor | the method has no refusal channel. `packIdentity` throws a `TypeError` (`identity.ts:100`), and today a caller without `scopes` already throws a `TypeError` here |
| `fireTimer` (12) | `{ result: "unknown", reason: "malformed timer key", timeoutEventId: null }` | 2408 |
| `attemptEffect` (16) | `unknown_effect` | today a throwing key gives this answer (3222) |
| `addPolicyRule` (18) | `accessor_member` for an accessor, `unsupported_form` for a Proxy, a Proxy prototype or an inherited declared member, with the member named | `admission.ts:166-175`. No new public code is added. |
| 19, 20 (scalars only), 11, 15, 17 (no input) | none | — |

**Precedence.** The copy is the first step of every entry. It comes before `unknown_destination`, the
power checks, `stale_dispatcher` and every content refusal. The copy refuses only non-plain inputs, so
for plain data each entry's precedence is unchanged. For non-plain inputs the precedence does change,
and §4 lists each change. Examples:
- a hidden Execution with a Proxy request now gives `malformed_value` instead of `unknown_destination`;
- a stale owner with a Proxy key now gives `unknown_effect` instead of `stale_dispatcher`;
- a caller that lacks the scope and has an accessor `initialInput` now gives `malformed_value`.

**Why the refusal discloses nothing.** The copy reads no Kernel state. Its classification, reason,
position 0 and null Execution ID are a function of the argument shapes alone, and its work depends only
on argument sizes. The refusal comes before any visibility check, so the answer is identical for a
visible, a hidden and a missing Execution ([identity](../../../../mental-model/concepts/identity.md);
the `unknown_destination` note at `refusal.ts:19-26`). The refusal records nothing, so it uses no
acceptance or refusal position.

**One caller rule for every entry.** Every caller entry copies all the declared caller members,
including optional ones it does not use. A caller is therefore accepted or refused the same way at every
entry. One consequence: an accessor `controlScopes` on a caller passed to `inspect` is now refused,
where today it never ran. §4 records this as a changed observation for non-plain inputs.

## 3. Why each criterion closes

**HI-1: entry copy.** Closed structurally by three parts.
- The copied types and the type fixture of §2.2.
- A reflection test over an entry table, `tests/host-input-entries.ts`. The table has one row per entry:
  the name, and each parameter classified as caller, approver, record (with its copy function), scalar,
  Kernel capability or Runtime envelope, plus the refusal channel. The test fails in either direction:
  if a name in `Object.getOwnPropertyNames(ExecutionCoordinator.prototype)` (without `constructor`) or
  in `Object.keys(facade)` has no row, or if a row has no method. It also checks each method's `length`
  against the row's parameter count.
- Static rules R1-R4 below, which read the same table.

A new public method without a row fails the reflection test. A row whose host parameter is not copied
fails R1.

**HI-2: plain data only.** Closed deterministically by rows generated from the entry table. For each
entry and each host record position, there is one row per shape:
- an own accessor;
- inherited data (`Object.create({ m })`);
- an inherited accessor (a class getter);
- a Proxy holder;
- a holder with a Proxy prototype.

For each list position, there are rows for a Proxy list, an accessor element, a hole and an array-like
object. Each row starts from a fixture in which the plain-data version of the same call would be
accepted, so the row's answer is caused by the shape alone. Each row asserts three things:
1. The entry's §2.4 answer.
2. A counter of zero:
   - accessor rows use counting getters and setters;
   - Proxy rows use a counting meta-handler (a Proxy handler that is itself a Proxy and counts every
     trap lookup).
3. An unchanged snapshot. Before and after the call, the test deep-compares `visibleExecutions` and
   `inspect` for each fixture Execution (views carry positions and versions), `pendingTimers()`,
   `inspectEffects`, `inspectPolicy` and `pendingEffects()`.

Proxy values at scalar and byte positions are added with their existing answers, which shows the
counter at zero there too.

**HI-3: the owner's acceptance test.** A manifest, `tests/host-input-cases.json`, holds 12 rows: 2
entries (`decideConsent` and `withdrawEffect`) × 6 shapes. Each row's expected observation is committed
in a commit before the runner, as K2.2b did with `admission-cases.json`.
- The frozen literal, the unfrozen literal and the constructor-field class instance each expect the
  plain-literal answer: a consent accepted, or `withdrawn`.
- The `namespace` getter, the Proxy and the `Object.create` row each expect `malformed_value`, a counter
  of 0 and an unchanged snapshot.

**HI-4: unchanged behavior for plain data.**
- **The argument.** The copy refuses only non-plain inputs. For plain data it reproduces every value the
  old code read, with markers only where a value is a non-primitive (§7.3). It moves every read before
  the first decision, and no host code runs in the copied reads, so a moved read cannot be observed.
- **The run.** Packet verify runs the full suites in CI from the first candidate, with a packet spec.
- **The old→new map.** The map in §4 is also committed as data: `tests/host-input-map.json` lists
  files, test names and manifest row IDs. A check in the packet spec then fails in two cases:
  - `git diff --name-only <base>..<C> -- packages/kernel/tests` names a file that is neither new nor in
    the map;
  - a changed row ID in `admission-cases.json`, `sweep/fault-scenarios.ts` or a golden-vector fixture
    is not in the map.

  The reviewer checks hunks inside mapped `.test.ts` files against their rows. That is a declared,
  bounded search.

**HI-5: no host read after the copy.** A new check, `checkEntryCopies`, sits in `zone-analysis.ts` and
is run by `tests/host-input-guard.test.ts`. It is a small extension of the existing TypeScript-AST guard,
not a new analyzer ([012](../../012-review-methods.md)). Its claim is bounded to the declared entries
and types (017 L-11). Its rules:
- **R1.** In each table entry, each host parameter is referenced exactly once in the body, as the
  argument of its copy function. A second read, an alias or a hand-off is a second reference.
- **R2.** The copy statements, and the refusal return that follows each one, are the body's first
  statements.
- **R3.** In zone files, a host type (`AuthenticatedCaller`, `Approver`, `CreateExecutionRequest`,
  `SubmitInputRequest`, `DispatchOptions`, `TakeoverRequest`, `RecoveryRequest`,
  `ProtocolFailureReport`, `TimerKey`, `ConsentRequest`, `EffectKey`) is a parameter type only on a table
  entry, in `host-input.ts`, or on `mayReachScope` and `scanScopes`.
- **R4.** No type assertion to a copied type appears outside `host-input.ts`.

The must-fail fixtures are in-memory edits of the real source, applied as the ablation tooling does.
Each must be reported:

| Fixture | Edit | Rule |
|---|---|---|
| MF-1 | the K22B-R02-01 shape: read `caller.namespace` after the copy in the facade's `withdrawEffect`. Also `const late = hostCaller.namespace` after the copy in `cancelExecution` | R1 |
| MF-2 | move `#visible` above the copy in `inspect` | R2 |
| MF-3 | declare `#visible(caller: AuthenticatedCaller, …)` | R3 |
| MF-4 | `hostCaller as unknown as CopiedCaller` in `coordinator.ts` | R4 |

The K22B-R02-01 gap note in `zone-analysis.ts:27-29` is removed. `checkPlanner` keeps its callback model
for the calls that really run host code mid-operation: the Driver, the clock, ports, adapters and
Outcome-envelope observation.

**ABL-B15 and ABL-B16 are retired as equivalent, with a mapping.** Their edit, `lateAttribution(text,
"caller" | "approver", …)` at `tests/admission-ablation.test.ts:159` and 165, moves the `namespace` read
after the basis. After the change, `#withdrawEffect` and `#decideConsent` read `namespace` from a frozen
copied record that owns it as data. No foreign code runs between the copy and their commit, so moving
the read changes nothing ([012](../../012-review-methods.md): an equivalent mutant records its argument).
The registry entry records the argument and maps each ablation to what now catches the defect it
modelled:
- the getter schedules it needed (rows CS-NS-withdraw-withdraw, -withdraw-attempt, -withdraw-cancel,
  CS-NS-approve-attempt and -approve-cancel) become HI-2 and HI-3 refusal rows;
- the late host read becomes MF-1.

The "Attribution can reenter too" comments at 3103 and the matching line in `#withdrawEffect` are
removed, because that reentry can no longer happen.

**HI-6: current records.** The changes are in §6. The reviewer checks them against the source.

## 4. Old→new test map plan

"Refusal row" means that the test keeps its schedule and now expects the §2.4 answer with a counter of 0.
"Plain port" means the test keeps its assertion with a plain-data input.

| Test | Today | Becomes |
|---|---|---|
| `cancellation.test.ts:434` (K13-A15) | `cancelScopes` getter on a caller | refusal row |
| `host-members.test.ts:221-227` | `controlScopes` inherited from a host class is "still honored" | refusal row (`inherited`). This narrows accepted DEC-8, as release decision 2 settles. |
| `host-members.test.ts:75` | takeover request getter | refusal row |
| `receipts.test.ts:178` (K11-R1-ID-01), `origin-regressions.test.ts:25` | Proxy `scopes` lists count the reads of a full scan | refusal row at the coordinator, plus a read-count test of `scanScopes` through the public `mayReachScope`. The coordinator-level property becomes structural: the coordinator calls the same scan on a frozen copy. |
| `admission-runs.ts` CS-NS rows (8): approve-withdraw, withdraw-approve, approve-deny, withdraw-withdraw, withdraw-attempt, withdraw-cancel, approve-attempt, approve-cancel | nested calls from a reentrant `namespace` getter | refusal rows. Each `review-b-0{1,2}/controls.mjs` schedule then gives either the entry refusal or its serial answer. |
| `admission-runs.ts` key-point rows (15): RV-REVOKE-K, RV-DENY-K, RV-NARROW-K, RV-WITHDRAW-K, RV-CORRECT-K, RV-APPROVE-K, RV-CONSENT-DENY-K, RV-CANCEL-K, DE-CLAIM-K, RV-REVOKE-K-EFFECT, DE-CLAIM-K-EFFECT, RV-REVOKE-K-PROXY-DESC, DE-CLAIM-K-PROXY-DESC, RV-REVOKE-K-PROXY-GET, DE-CLAIM-K-PROXY-GET | a key getter or Proxy reenters at a key read | refusal rows (`unknown_effect` for `attemptEffect`; `malformed_value` otherwise) |
| `admission-runs.ts` PG-SHAPE rows (22) | `addPolicyRule` shapes | unchanged codes; inherited and Proxy-prototype rows are added |
| ABL-B15, ABL-B16 | late-attribution ablations | retired (§3) |
| `activation-identity.test.ts:268-290` | takeover, recovery and protocol requests with an `activationId` getter | plain port (the equality assertion holds) plus refusal rows |
| `control-observation.test.ts` (5 schedules) | control-request getters reenter | refusal rows |
| `byte-consumers.test.ts:76-86` | `initialInput` getter | refusal row |
| `creation.test.ts` 468, 541, 697, 785 (`payloadGetterInput`); 1094-1120 (`authorityContext` getter); 1123-1130 (inherited request, which "reads as missing"); 994 and 1016 (revoked Proxy as the request and as `initialInput`) | getters, inheritance, Proxies | refusal rows. The getter-content cases keep their plain twins. |
| `dispatch.test.ts` 588, 658 (`payloadGetterInput`); `bound` getters 213, 230, 738, 867, 1040; inherited `bound` 1632-1636 | as named | refusal rows |
| `ingress.test.ts:101` (`withPayloadGetter`), 969 (revoked Proxy request) | as named | refusal rows |
| `review-11-probes.test.ts:40` | `reportProtocolFailure` getter | refusal row |
| `recovery-ambient.test.ts:166`, `whole-view-ambient.test.ts:69` | the control-request part of the schedule | refusal row; the Outcome part is unchanged |
| `refusal-diagnostics-fixture.ts:48` | named control-request getter | refusal row; the Outcome part is unchanged |
| `waits-timers.test.ts:208-219`, 224 | accessor, inherited and throwing timer keys | `malformed timer key`, with a counter of 0 |
| `poison-catalog.test.ts` 118-125, 134, 139, 157, 168-175, 186-193, 257-264, 436 | create getter, `submitInput` Proxy, `bound` getter, `available` list Proxy, control getters, timer-key getter, `attemptEffect` Proxy key | refusal rows. The catalog's "runs no poisoned code" claim holds because the call is refused. |
| fault sweep (`sweep/fault-scenarios.ts`) | 66 scenarios | added: one scenario for each new copy-refusal exit in `submitOutcome`, `requestTakeover`, `recoverExecution` and `reportProtocolFailure`, so the exit inventory still covers every exit. No existing scenario is edited. |

Unchanged, because the input is out of scope:
- **Outcome envelopes:** `outcome-hostile`, `outcome-acceptance`, `outcome-partial-claim`, `transaction`,
  `byte-aggregation`, `aggregate-refusal`, the Outcome parts of `activation-identity`,
  `effects-acceptance`, `effects-refusal`, and `admission-runs.ts:1429` and 1442.
- **Driver and options:** `cancellation.test.ts:373` and 385, `host-members.test.ts:157` and 264,
  `poison-catalog.test.ts:106` and 243.
- **Ports and configuration:** `contract-admission`, `effects-dispatch.test.ts:229`,
  `effects-surface.test.ts:115`, `admission-runs.ts:1454`.
- **Plain callers under ambient poisoning:** `cancellation.test.ts:79`.
- **Hostile values at scalar positions:** `dispatch.test.ts:1297-1311`, `creation.test.ts:962`, 978 and
  1004, `ingress.test.ts:933-935`.
- `dispatch.test.ts:1621`: `Array.prototype.bound` with `[]` as options, which is plain.

### 4.1 The binding facade

`tests/binding-facade.ts` (67 test files depend on it) converts live values lazily, through a Proxy over
create, input and recovery requests. The core would refuse each of these Proxies. So the facade switches
to an eager, shape-preserving conversion:
- a Proxy or a primitive passes through unchanged;
- any other value becomes a new object with the same prototype;
- an own data property is converted (live roots to bytes, nested shapes recursively);
- an own accessor descriptor is copied as is and never called.

The core then sees the same shape the test built, so a getter test still meets a getter. The Outcome
facade keeps its Proxy, because the Outcome envelope is out of scope.

The risk of eager conversion: a fixture whose live value the SDK wrapper refuses, at a field the core
never reached because an earlier refusal fired first, would now throw `context.failure`. Each such
fixture switches to `rawBytes` or `jsonBytes` and is listed in the implementation report. Each
conversion is a facade change, not an expectation change.

## 5. Objects that keep DEC-8, and why that is safe

These objects keep DEC-8 ([K1.2-correction-01 contract](../K1.2-correction-01/contract.md) DEC-8;
002's ambient-read rule):

| Object | Members | Read |
|---|---|---|
| `CoordinatorOptions` | `driver`, `mailboxCapacity`, `emissionsPerOutcome`, `clock` | at construction (1079) |
| Driver | `deliver`; `isSafeToReplace` (2037); `requestCancellation` (2926) | during operations |
| clock | `now` | during operations |
| Effect configuration | `admission` (presence), `effectsPerOutcome`, `adapter`, `contracts` | `effect-mode.ts:107-112` |
| adapter and contract port | `invoke`, `check` | at installation (2968-2970) |

The brief puts these out of scope.

Keeping DEC-8 for them is safe for two reasons:
1. Options, configuration and port members are looked up once, at construction or installation, before
   any Execution exists.
2. The callbacks are foreign calls by design. Each is guarded in its own way:
   - K1.2-DEC-19's revalidation after `isSafeToReplace`
     ([K1.2 contract](../K1.2/contract.md) DEC-19);
   - `checkPlanner`'s rule that the basis is bound after the last callback;
   - DEC-9's prebuilt recovery commits;
   - K2.2b's attempt shape: one foreign contract check, then one commit with no foreign code.

**What this packet adds for these paths.** Caller and request values are copied before any callback
runs. A reentrant callback can therefore no longer change the outer call's caller powers, its attribution
or its request fields. Before this packet, `requestTakeover` read `caller.namespace` after the Driver
callback (2136). That read now comes from the copy.

**The remaining limit.** Driver callbacks (`deliver`, `isSafeToReplace`, `requestCancellation`), the
clock, and the policy, contract and adapter ports still run host code mid-operation, and that code may
reenter other controls. The Outcome envelope still runs Runtime code through its own accessors and Proxies
(017 L-09). §6 records the first part as a new limit.

## 6. Planned record changes

All of these land with the build. None ships before acceptance.

**002 ([implemented baseline](../../002-implemented-kernel-baseline.md))**
- The DEC-8 ambient-read bullet (431-444): callers and requests are no longer trusted host objects read
  through `hostMember`. The bullet names the objects that keep the rule (§5) and moves the
  ambient-prototype stop rule into the copy.
- Control authority (463-469): `controlScopes` is copied at entry, and an inherited one is refused.
- K2.2b admission (843 and the "finish reading the caller's powers" sentence): `approveScopes` and
  `namespace` come from the entry copy.
- Work bound S (918): S also counts the copy's work, that is, declared members × prototype depth plus
  list lengths.
- A new section, "Host inputs (HOST-INPUT-01)". It holds the copy rule, the refused shapes, the §2.4
  answers, the static rules and their evidence, and the poison-sweep and fault-sweep reach for the new
  code.
- A count correction: the K2.2b text says `admission-cases.json` has 220 rows; the file at the base has
  240. The new count is recorded after the map lands.

**017 ([known limitations](../../017-known-limitations.md))**. The owner approves these through the
design check:
- **New: a Kernel-issued caller handle (option C) is deferred.** Not guaranteed: the Kernel cannot verify
  that a caller is who it says. It trusts the in-process host's authentication. Fix trigger: callers that
  cross a process boundary (the remote-worker row of
  [deployment](../../../../mental-model/deployment.md)). Expected fix: a verifiable credential designed
  together with transport authentication. Source: release 01 decision 3.
- **New: callbacks and ports run host code mid-operation** (§5). Fix trigger: a reentry that the
  revalidation cannot catch, or a callback that has to be untrusted.
- **New, or an extension of L-05 to the core: interceptor-backed objects.** Two kinds of object get past
  the copy:
  - an interceptor-backed object can run host code inside a descriptor query, because `isProxy` does not
    detect it. Examples are a `vm` context's global whose sandbox is a Proxy, and native-addon objects;
  - an exotic object whose descriptor query throws makes the throw escape the entry.

  Either way, nothing is recorded.
- **New: a non-text `namespace` or scope entry from the host is not refused** (§7.3). Fix trigger: the
  same as option C.
- L-09: the text changes from "Both core and wrapper envelopes" to name the Outcome envelope. Host-entry
  request envelopes are now plain-data-only.

**Layer 3**
- [`values.md`](../../../../mental-model/concepts/values.md) 385-390, "The request envelope is read
  differently". The paragraph splits in two. A host entry's request is copied at entry as plain data,
  and an accessor, an inherited member or a Proxy is refused. The Runtime Outcome envelope keeps the old
  rule. 218-225 changes to match.
- [`sources.md`](../../../../mental-model/sources.md) line 70: the same distinction.
- [`execution-cycle.md`](../../../../mental-model/mechanisms/execution-cycle.md) line 89 ("authentication
  comes before anything is read") still holds, because the copy reads no Kernel state. At most one
  clarifying sentence is added.
- [`authority.md`](../../../../mental-model/concepts/authority.md) line 17 was checked; no change is
  needed.
- The [reference index](../../../../mental-model/reference.md) changes only if a term is added. This
  design adds no Layer-3 term. "Copied host input" stays an implementation term in 002.
- No Layer-3 page names `AuthenticatedCaller` or `hostMember`.

## 7. Questions and classification

### 7.1 Owner question (one)

**Q1. Object values at text positions: HI-1 and HI-4 pull apart.**
- **The case.** A plain caller whose `namespace` or `scopes` entry is an object, for example
  `{ namespace: {}, scopes: ["a"] }`, is plain data with a wrongly typed value.
- **Today.** No entry except `createExecution` and `submitInput` refuses such a caller. Those two throw a
  `TypeError` from `packIdentity`. Every other entry stores the host object by reference in a consent,
  withdrawal, cancellation or history record (`approver`, `actorNamespace`), and views return it
  (`inspection.ts:140`, 300). A later view build could then read that object.
- **The conflict.** HI-1 wants no host object reachable after the copy. HI-4 wants identical
  observations for plain data.
- **Options.**
  - **(a) Recommended: a Kernel marker.** The marker replaces the object (§2.3). Nothing new is refused.
    Text comparisons and `packIdentity` behave as today. The only visible difference is that such a
    record holds the marker instead of the host object. No test uses a non-text `namespace` (a grep of
    `tests/` found none). The change is listed in the map as a changed observation for a value that the
    host type forbids.
  - **(b) Keep the reference.** It satisfies HI-4 to the letter, but it leaves a host object reachable
    from Kernel state, against HI-1.
  - **(c) Refuse non-text caller members at entry.** It closes the gap, but it is a new refusal for
    plain data. That is new semantics and hits a brief stop condition.

  The recommendation is (a), with the gap recorded in 017 (§6) and its fix tied to option C.

### 7.2 Settled by the release or the brief

- Lists are arrays. Array-like objects, holes and accessor elements are refused (HI-2).
- An inherited declared member is refused, including a class-supplied `controlScopes`. This narrows
  DEC-8 for callers and requests (release decision 2) and narrows KC1-DEC-6's "inherited reads as
  missing" for host requests. The Outcome envelope keeps KC1-DEC-6.
- Class instances with constructor-assigned fields are accepted (HI-3). This is why only declared members
  are examined (§2.3).
- The refusal reuses existing classifications and codes. A new public classification would reshape the
  API beyond refusing the forbidden shapes (brief, out of scope).
- `checkPlanner`'s partial callback model is replaced, for host inputs, by R1-R4 (brief suspect design 2;
  owner choice B-03 decision 6).

### 7.3 Routine implementation choices

- The copy sites, the parameter renaming, and copying at the facade lambdas (§2.1).
- One caller copy for all entries (§2.4).
- No catch-all `try`. A thrown descriptor query escapes before any decision (§2.3).
- `visibleExecutions` throws a `TypeError`, because it has no refusal channel (§2.4).
- Primitive list values are copied as is, so plain-data scans are unchanged. For example, a string
  `scopes` still scans by character. This is pre-existing behavior for a value the host type forbids;
  see the 017 entry in §6.
- The marker helper, and `acceptCanonicalBytes` split into copy and parse.
- The binding facade's eager conversion (§4.1).

### 7.4 Conflicts with accepted design, with evidence

- **DEC-8 for callers.** `envelope.ts:274-292` documents that class-supplied caller members are honored,
  and `host-members.test.ts:221-227` pins that. The release replaces it for callers and requests. It
  stays for the objects in §5. This is settled, not open.
- **`values.md` 385-390 and KC1-DEC-6.** The current Layer-3 text applies the envelope rule to "a core
  call, such as a create or a submit". §6 replaces it for host entries.
- **002's admission manifest count** (220 against 240 rows at the base): a documentation discrepancy,
  corrected in §6.

No other conflict was found. In particular:
- the Driver receives the Kernel's own `exchange.activation` (2038), not a host request, so no Driver or
  port contract changes;
- no receipt, ID or plain-data refusal order changes.
