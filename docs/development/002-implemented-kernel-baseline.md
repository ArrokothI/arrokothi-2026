# Implemented kernel baseline

This page maps the implemented surface; [007](007-work-packets.md) owns acceptance, integration
and release. Package version `0.8.1` is not an exact experimental identity or a durability verdict.
Canonical meanings remain with the [reference index](../../mental-model/reference.md).

The supported application SDK reaches the private Kernel package (K1.4,
[§16](#16-application-sdk-above-core)): every start, input, confirmation, cancellation and run is a Kernel
call, and one legacy Execution Driver runs the `@arrokothi/core` Harness, Agent/Workflow controllers,
Effects, waits and process-local resumptions as its native Runtime. The numbered capability sections
below describe that legacy implementation and its useful regressions. [Kernel ownership](kernel-ownership.md) records
current source boundaries and the owners of deferred extraction. Historical inspection/test counts
and incremental migration notes are preserved in the [archive](archive.md).

The private `@arrokothi/kernel` package separately implements an in-memory `ExecutionCoordinator`:
atomic creation with initial input, post-creation ingress under the Input ID triple, separate
receipts, batch reservation, asynchronous Driver dispatch, ordinary redelivery and scoped inspection;
and Outcome acceptance with replay and conflict, whole-batch acknowledgment, progress, Emissions,
`continue`/`complete`/`fail`, terminal disposition of unprocessed input, authorized takeover and
inspectable recovery holds ([Outcome acceptance API](#outcome-acceptance-api)); and waits with
deadlines, an injected clock, host-pumped timers, wait-ended batch selection, out-of-band
cancellation and the Execution deadline ([Waits, timers and cancellation API](#waits-timers-and-cancellation-api)).
It refuses new ordinary input to a terminal destination. BINDING-01 changes every value root to canonical
`Uint8Array` input, copied before strict validation. The project-written core parser/encoder checks
UTF-8, duplicates, exact JCS spelling and all four limits. Its intrinsics are captured at module load.
Readers receive deeply frozen values parsed from the owned bytes; the private owned record retains
bytes, text and count. Primitive identity fields keep their existing string form and limits.

The unchanged live-object capture implementation and `canonicalize@3.0.0` dependency now live in
`packages/sdk/src/internal/`, without a Kernel import. The public SDK graph reaches it through the bridge
codec and the K14-5 wrapper export (`toCanonicalBytes`, in `wrapper.ts`). The core has
no JCS or SDK dependency. The wrapper retains its byte stop, meter, Proxy/internal-slot refusals and
R1–R4, described below. The internal `canonicalizeJsonText` adapter caps its input at 8 MiB before
copying, checks decoded duplicates and sends its canonical output through strict core validation;
future transports must cap accumulation/decompression themselves. Decoder metering remains L-14.

[007](007-work-packets.md) owns acceptance, integration and hold status. `ExecutionDriver.deliver(activation, settlement, submission)` returns only `undefined` and
reports delivery through the per-delivery Kernel-owned `DeliverySettlement` capability while carrying the per-attempt `SubmissionGrant`; the Kernel never observes a Driver-returned
Promise. The settlement lifetime is one physical delivery; the submission lifetime is one Runtime attempt, as [execution-cycle](../../mental-model/mechanisms/execution-cycle.md) owns.

Effects: a coordinator the package entry builds refuses an Outcome proposing an Effect whole, and
a surface a later packet owns refuses by name. K2.1 adds Effect intents, their same-Outcome binding
and test-mode attempts only behind an internal test factory the entry does not export
([Effect intent API](#effect-intent-api-k21-test-mode)). K2.2a adds the operation contract
([Operation contract](#operation-contract-k22a)). K2.2b replaces the test admission with production
admission: policy rules, exact consent, withdrawal, dispatch ownership and the admission receipt, with
one contract check ([Admission](#admission-k22b)). Settlement is K2.3's, and the public entry refuses
Effects until then. The SDK is routed through the private target package by K1.4's legacy bridge
([§16](#16-application-sdk-above-core)).

## Value refusal diagnostics

`packages/sdk/src/internal/value-capture.ts` preserves its exact accepted-value capture, canonical bytes, four limits, single
observations and byte-budget stopping rules. For each refused root it retains at most eight details
with relative paths of at most 128 printable ASCII units (otherwise `<omitted>`) and messages of at
most 1,024 printable ASCII units (otherwise `<message omitted>`). Paths are bounded before member
names are concatenated, including phantom properties and paths below long ancestors. The remaining
issues contribute exact `occurrences` counts per code, ordered by first remaining occurrence, with
no individual locations. Thus a root retains at most 19 diagnostic records (8 details + 11 codes),
not one object per invalid position. Only diagnostics are compressed; all originally observable
positions up to the byte stop are still observed, including sibling roots before Outcome authority.
Diagnostic type labels use only null/typeof classification. They do not inspect constructor, name,
message, array shape or a thrown value's properties. This removes the diagnostic prototype-chain
walk on every refused foreign object and structural-observation failure.

`canonicalize` and `boundaryValueIssues` in the internal wrapper preserve these counts. The byte core reports its first located byte-validation issue per root; envelope diagnostics keep their existing aggregation and authority order. Creation/ingress render suffix multiplicity explicitly; Outcome/control rendering composes
the weighted roots into DEC-5's first eight details and exact remaining counts without expansion.
No aggregate semantic size cap is introduced. This records the in-process choice at
[values' diagnostic-storage marker](../../mental-model/concepts/values.md#fixed-semantic-limits).

**SDK wrapper work meter (K1.1-correction-03).** V-D1 is a metered-work bound for capture
([decision-05](work/K1.2/decision-05.md); the meaning is stated once in
[values](../../mental-model/concepts/values.md#fixed-semantic-limits)). Each `accept` call creates one
capture state, so every root has its own meter. Units, each charged before its work except a listing,
which is charged as soon as it returns:

| Unit | Charged for | Units |
|---|---|---|
| visit | one value: typeof classification; for an object, the Proxy test, cycle and depth tests, `IsArray`, prototype observation, the internal-slot tests and an array's `length` | 1 |
| listing | one own-names or own-symbols listing | 1 + its length |
| element | one array position: its own descriptor and its one ordinary read | 1 |
| descriptor | one object member's own descriptor, or a listed array index at or past `length` (on an array already refused) | 1 |
| read | one object member's ordinary read | 1 |
| string | scanning one string value or member name of at most 131,072 UTF-16 units; a longer one is refused by its length and costs no string units | its length |
| diagnostic | recording one issue | 1 |

The budget is `CAPTURE_WORK_BUDGET` = B = 3 × 1,048,576 = 3,145,728. Derivation: the canonical form
of an accepted value splits into disjoint parts per node, and each node's own units are at most three
times its own bytes. An array of n ≥ 1 entries costs 2n + 4 units for n + 1 bytes, which is at most
3n + 3; an empty array costs 4 units for 2 bytes. An object of n ≥ 1 members with name lengths ℓᵢ
costs 3n + 3 + Σℓᵢ units for at least 4n + 1 + Σℓᵢ bytes; an empty object costs 3 units for 2 bytes.
A string of ℓ units costs 1 + ℓ for at least ℓ + 2 bytes, and every other scalar costs 1 for at
least 1. Units only grow during a capture, so an accepted value is within B at every
point and the meter never refuses one. B is a proven upper bound, not an attained maximum. The
costliest acceptance found is a root array of four mid arrays of 4,096 chains, each chain 30 singleton
arrays around `0`, plus a partial mid array of 528 chains. It is 1,048,555 bytes and costs exactly
3,094,930 units, 98.4% of B. The 50,798-unit gap is open; the exact maximum is a large integer
optimization. `capture-work.test.ts` asserts this witness and the other at-limit families exactly.
`encode` runs only on an accepted, wrapper-owned snapshot and is outside the meter. It adds the same
work to every acceptance and none to any refusal.

A charge that passes B stops reading the root and records one root-located issue, which is not
charged: code `too_much_work`, message "reading this value passed the work budget of 3145728 units
that bounds every acceptable value; the rest of the value was not read". The meter stop and the byte
stop (`too_many_bytes`) are exclusive; whichever comes first ends reading, and diagnostics describe
the positions examined up to it. Either charge reports a stop with the same private unique-symbol result, `STOPPED`, which is
separate from both accepted `false`/`null` and the non-stopping `REFUSED` result. Each active caller
returns it before more traversal or bookkeeping. After the transition, only the crossing writer's
fixed accounting and one bounded stop issue, paired cycle deletion, and root refusal packaging with
the two fixed evidence-record freezes remain. No snapshot write, pending-list growth, finish helper,
new observation or serialization is permitted. R1 therefore permits at most the single listing whose
own returned-length charge crossed the budget.

SC10/SC11 in `capture-metering.ts` check this protocol for direct, statically named module-level
functions and const function bindings, including return types and the root handler. They reject nested
callables/classes around stop-capable work. Aliases, computed/dynamic calls, `.call`/`.apply`, shadowed
bindings and escaped state are declared static gaps, not proven safe forms. The disposable-source
trace in `capture-stop.test.ts` observes actual root state, snapshot allocations/writes, finishing,
freezing and native observations independently of the returned sentinel. Its checked site inventory,
negative controls and declared finite continuation search are regression evidence, not a proof over
future JavaScript. Verification declares the 38-shape small corpus and the full design-03 matrix;
condition D2 permits a declared verify subset if needed to keep the gate within about two hours,
with the full C run recorded separately. One alignment is the exception: when the stop lands on a refused
position's own diagnostic unit, that position was examined but the stop issue takes its place, so the
diagnostic units exceed the counted occurrences by one (`capture-work.test.ts` pins it). `too_much_work` remains an internal wrapper issue code; the core does not run that meter. Review 08's
family (`K12C1-R8-VALUE-DEPTH-01`: 4,096 × 256 foreign objects at nesting depth) now stops at B + 1
units, after 786,025 refused positions at depth 2 and 785,967 at depth 31 (owner design check Q1,
under decision-05 item 2). Per refused position it charges the same units at every depth, because
cycle detection uses a wrapper-created `Set` reached through load-time methods. That set never holds
more than 32 entries. `captureWithWork` in the internal SDK capture module returns the result with its per-kind counts.
Tests use it, and `index.ts` does not re-export it.

**Proxy and internal-slot refusal.** Every Proxy, including revoked and callable ones, is refused at
every depth before any other observation, by `util.types.isProxy` read at load: `unsupported_form`,
"value is a Proxy; capture refuses every Proxy before observing it". No trap runs. A non-array object
whose prototype is `Object.prototype` or `null` is then tested for internal slots before any own-key
listing. The tests are `util.types.isMap`, `isSet`, `isWeakMap`, `isWeakSet`, `isDate`, `isRegExp`,
`isAnyArrayBuffer`, `isArrayBufferView`, `isBoxedPrimitive`, `isNativeError`, `isPromise`,
`isGeneratorObject`, `isMapIterator`, `isSetIterator`, `isArgumentsObject`,
`isModuleNamespaceObject` and `isExternal`, plus `JSON.isRawJSON`. All are native and read at load.
`util.types.isKeyObject` and `isCryptoKey` are not used: in Node v26.10.0 they are JavaScript
functions that read the configurable `process.versions` on every call, so calling them would run
ambient code inside capture. `isExternal` has no maintained witness, because no JavaScript value is
an External without a native addon. A match is refused with `unsupported_form`, "expected a plain object, received a
built-in object whose content is kept in internal slots". A built-in with its own non-plain
prototype is still refused by the prototype check, unchanged. Arguments objects, module namespaces
and raw JSON objects are refused even with their natural prototypes (design check Q4). This closes
`SELF-K113-RAWJSON-01`: `JSON.rawJSON("1")` was accepted at base as `{"rawJSON":"1"}`. Detection
never uses prototype identity, constructor names or `Symbol.toStringTag`. Core identity text (`acceptIdentityText`) checks primitive type, well-formed UTF-16 and the string
limit directly with captured intrinsics, without canonicalization. Its existing Proxy-first label
is retained.

**Declared limits.** The meter's per-unit constants rest on capture never running a trap of a
value that is itself a Proxy and never invoking an accessor. Four residuals are outside them:
- **(R1)** The own-key listings of one object per root, its symbols then its names. Their lengths
  are unknown until they return, and their charge then stops the root. A listing within B adds at
  most a logarithmic sorting factor per name.
- **(R2)** Host objects with interceptors. These can forward to caller-defined code: the global of
  a `vm` context created from a Proxy is not a Proxy, and its listings run that Proxy's traps.
  `capture-refusals.test.ts` pins this.
- **(R3)** Hash-table member lookups, which are expected to cost a constant, not proven to.
- **(R4)** Own entries that a listing walks but does not return, such as private names, or
  element storage left by deleted indices. No observation reports their number, so they are
  not metered, and a shared object repeats their cost on every occurrence. For example, an
  object carrying 100,000 private fields, shared 1,024 times, costs 5,122 units and about 5 s.
  The owner accepted R4 as the fourth residual
  ([owner choice 01](work/K1.1-correction-03/owner-choice-01.md)). BINDING-01's bytes core removes
  it from the Kernel: the core receives canonical bytes and never lists a caller object. The
  caller-side wrapper then carries it under its cooperative contract.

Kinds with no side-effect-free internal-slot test stay accepted as their own data when given a
plain prototype, usually as `{}`, under the cooperative contract (design check Q6). These kinds are
WeakRef, FinalizationRegistry, the Temporal types, Intl objects, DisposableStack,
AsyncDisposableStack, Array, String and RegExp-string iterators, iterator helpers, WebAssembly
objects, private-field platform classes, and Node's `KeyObject` and `CryptoKey`. This narrows the
claim to detectable kinds. [Host inputs](#host-inputs-host-input-01)
describes the separate entry copy, including actor lists, policy snapshots and the treatment of
Proxies by position. The Runtime's Outcome envelope and the SDK wrapper stay under
the envelope rule, so an Outcome envelope accessor or Proxy can still run Runtime code in the Kernel between
root captures. L-09 records the three parts. Each core byte root is copied once (a host request's by the
entry copy) and validated where it was. Protection against hostile in-process code requires isolation or
transport containment, not V-D1, and this binding provides neither CPU preemption nor physical
containment. Decision-03/04 item 5's prohibition on Proxy refusal and decision-04 item 1's live-Proxy
exclusion are superseded for capture by [DESIGN-AUDIT-01 decision-01](work/DESIGN-AUDIT-01/decision-01.md)
items 2–3. [Blocker-01](work/K1.2-correction-01/blocker-01.md) and
[blocker-02](work/K1.2-correction-01/blocker-02.md) keep their counterexamples, which are now refused
with zero trap calls.

The byte stop and its exact charges, the four limits, exact accepted values and DEC-7 weights are
unchanged. `capture-metering.test.ts` checks statically that capture observes caller values only
through metered helpers, and that every other loop in the SDK capture module carries its own cap. `capture-work.test.ts` compares wrapped engine operations with the units
charged, and `capture-corpus.test.ts` runs the declared generated corpus. Timing is an observation
only. The V-D1 claim, in this metered meaning with residuals R1–R4, and the classification claim for the
detectable kinds are claimed again. The owner released the holds of
[invalidation-02](work/K1.2/invalidation-02.md) and
[DESIGN-AUDIT-01 invalidation-01](work/DESIGN-AUDIT-01/invalidation-01.md) on 2026-10-19
([hold release](work/K1.1-correction-03/hold-release-01.md)). The deliberate limits are listed in
[known limitations](017-known-limitations.md). The owner released [invalidation-03](work/DESIGN-AUDIT-01/invalidation-03.md)'s V-ENV hold for the core
on 2026-10-22 ([hold release](work/BINDING-01/hold-release-01.md)). The core claim is limited to admission,
parsed content and equality after trusted initialization: call-time binding replacement/shadowing cannot
steer them. The SDK wrapper's L-01 check (K14-5) resolves the serializer's eight free identifiers at
`createApplication`, at each `toCanonicalBytes` call and inside the serializer window, and refuses when a
free reference, its own `globalThis` property and the load-time capture differ; its residual precondition
is genuine intrinsics at SDK module load (L-01). Wrapper stable-realm fidelity and containment remain
outside it. The register now records the released core V-ENV, V-D1, Proxy and re-prototyped-built-in claims.
Its unread entries are the `unread:*` rows of the corpus report's `register.by_classification` (017 L-17);
at `302fee9de7dc857ce58cf1e86d7fbb223af7c5fb` they were 1,174. Those entries earn no credit and carry no per-entry semantic
limit until a recorded reading; no historical evidence is promoted by this relocation.

Plain strings first receive a UTF-16 length precheck. More than twice the 65,536-scalar limit
cannot fit even if every scalar uses a surrogate pair; refusing there avoids an engine flattening
the entire oversized string on its first character access. Such inputs report `string_too_long`,
including those that are also malformed Unicode. Shorter strings keep the existing bounded scalar
scan. Exact accepted values, scalar limits, read-count upper bounds and full refusal byte charges
are unchanged. [String closure](work/K1.2-correction-01/string-closure-04.md) records this additional
implementer-found dependency and its distinguishing evidence.

## Request identity API

The target Kernel accepts caller-chosen creation-key text in
`CreateExecutionRequest.creationKey`. Its complete `CreationRequestId` contains
`{ producerNamespace, scope, requestKey }`; `scope` is the selected creation authority scope.
`creationRequestIdKey(...)` produces the packed lookup key. Post-creation input uses
`InputId { producerNamespace, destination, requestKey }` and `inputIdKey(...)`.

The host supplies `AuthenticatedCaller.namespace` through authentication. Creation selects one
authority scope that the caller may reach; `AuthenticatedCaller.scopes` is the separate permission
list, not the creation identity's scope value. The creation key becomes `CreationRequestId.requestKey`.
`packages/kernel/tests/creation.test.ts` covers separation both between producers and between two
authority scopes of one producer. Identity components, their encoding and retry behavior are unchanged
by the symbol cleanup.

`inputIdKey(...)` and `creationRequestIdKey(...)` pack their parts with `packIdentity`, which
length-prefixes each part rather than hashing it, so no choice of caller text makes two identities
collide. A `Receipt` is a frozen in-memory record `{ boundary, token, position }`. `boundary` is one of
the four implemented `ReceiptBoundary` values: `creation`, `input_ingress`, `dispatch_intent` or
`outcome_acceptance`.
`token` is opaque to callers and derives only from the owning Execution and its position, so it reveals
no coordinator-wide order. `position` is that Execution's own acceptance index, and creation is 1.
Exact replay returns the same receipt object. Receipts have no serialized form yet. These are this
implementation's choices for the representations `concepts/identity.md` leaves open.

Retention, as the in-memory coordinator publishes it: no creation key and no Input ID ever expires
while the coordinator lives, and nothing survives it. Deduplication is therefore exact for the
coordinator's lifetime, and no expired-key case exists. A profile that expires keys must publish
its own expired-key policy before enabling expiry (`mechanisms/evidence.md#retention-and-deletion`).

## Outcome acceptance API

`ExecutionCoordinator.submitOutcome(caller, envelope, submission)` takes an `OutcomeEnvelope`:
`executionId`, `activationId`, `writerEpoch`, `baseProgressRevision`, `progress`, optional
`emissions` (each `{ emissionKey, value }`), optional `effects` and `next` (`{ step: "continue" }`,
`{ step: "complete", result }`, `{ step: "fail", error }`, `{ step: "await", wait }`, which registers
a wait as [below](#waits-timers-and-cancellation-api)), plus the attempt-bound `SubmissionGrant` the Kernel handed to the Driver with the current
attempt. The envelope names the exchange and the attempt it answers; nothing is defaulted from the
current exchange. Every field is read once from the envelope's own data, and each value root
(progress, each Emission value, the result or error) is captured once and measured on its own. An own
field the binding does not know is refused rather than ignored, as is any non-empty `effects` on a
coordinator the package entry builds ([Effect intent API](#effect-intent-api-k21-test-mode) for the
test-mode exception).

The Activation field is an opaque primitive JavaScript string, compared unchanged by exact UTF-16
code-unit equality. Empty text, lone surrogates and strings over 65,536 scalars are structurally
well formed; a different string names a different exchange, not malformed content. No coercion,
normalization, truncation, Unicode check or boundary-value size limit is applied to this ID.
Missing, non-string (including boxed-string) and unobservable fields remain unusable. The same rule
is used by Outcome replay/currency/content and `requestTakeover`, `recoverExecution`, and
`reportProtocolFailure`. [Identity](../../mental-model/concepts/identity.md#runtime-attempt) owns the
producer/consumer requirement. Creation and Execution-ID behavior are unchanged: the ID combines
bounded caller scope/key with an unbounded trusted namespace, then dispatch adds its exchange
suffix. The binding adds no semantic identity-length limit; JavaScript string-allocation limits
still apply to both individual IDs and their compositions. At a trusted namespace above half the
engine maximum, creation, dispatch and `continue` can succeed while Emission/result ID construction
throws before acceptance mutates state; input ingress can likewise exceed allocation limits while
packing the same namespace twice, before mutation. This binding does not claim producer/consumer closure
beyond those allocation limits. Caller keys,
Emission keys and the value roots keep their existing Unicode and size checks.

Unknown-field diagnostic names on the Outcome, `next` and Emission envelopes retain at most 128
printable ASCII code units per name; longer or other names are replaced by a fixed omission marker.
The field is still refused whole and its value is never read. Outcome/control identity fragments,
including matched Activation IDs, Execution IDs, duplicate Emission keys and missing-code pins,
likewise retain at most 128 printable ASCII units or become `<identity omitted>` before
concatenation. Identity-only refusals are at most 1,024 units and missing-code reasons at most 600.
Structured IDs and actor attribution stay exact; no proposed content is repaired or accepted.

Outcome/control content diagnostics follow [correction DEC-5](work/K1.2-correction-01/contract.md):
the first eight captured issues retain ordered details; remaining issues contribute exact counts
for every code, in first remaining occurrence order. Value paths are bounded during capture and again at rendering to
128 printable ASCII units or `<omitted>` before adding their root label; messages use 1,024 units
or `<message omitted>`. The complete content reason is at most 16,384 UTF-16 units regardless of
issue count or configured Emission capacity. Classification still uses the complete captured
result. Capture remains eager; value diagnostics are stored under [DEC-7](work/K1.2-correction-01/contract.md)
and envelope diagnostics are projected at rendering. DEC-5 owns the whole-reason bound and its
derivation; the value collector preserves its counts without a per-position retained list.

A hold's permitted actions describe operations the hold itself does not refuse. Takeover still
requires the Driver's safe-replacement declaration; an absent or denying callback can refuse it as
`unsafe_replacement`. This list is not a promise that all other preconditions are met.

The K1.2-added redelivery recovery-held refusal also bounds its Activation fragment under DEC-4.
Explicit delivery/protocol diagnostic payloads keep their separate first-1,024-UTF-16-unit rule;
hold/history and redelivery explanations add fixed text.

The order is `execution-cycle.md`'s, after the entry copy of the caller, which reads no Kernel state
(HOST-INPUT-01): the caller is scoped to the named Execution before anything else is read; an already accepted Outcome under the same Activation ID is looked up next, and an exact
duplicate (equal captured content) returns the original receipt and decision while anything else is
refused as `duplicate_conflict` (only a well-formed Activation ID is looked up; a missing, malformed
or unobservable one addresses no accepted Outcome); then terminal state, then the exchange's current Activation ID, writer
epoch and base progress revision (`stale_exchange`), then the submission grant: only a proposal
presenting the exchange's current grant — by reference identity, never by fields — is the current
attempt answering, and anything else is refused as `unauthorized_submission` with no accepted-state
mutation beyond the recorded refusal; then content (`malformed_envelope`, or
`capacity_exhausted` above the declared Emission limit). Exchange currency is per-coordinate, and the
Activation ID is one of the coordinates: no unresolved exchange, or a well-formed Activation ID,
writer epoch or base progress revision that does not match the unresolved exchange, refuses as
`stale_exchange` whatever the other coordinates or the grant present, while a missing, malformed or
unobservable coordinate alone never establishes staleness and is a content-group refusal after
authority, reported with the other content issues (K12-R11-ORDER-01, K1.2 decision-02). Capture is
eager and may compute content diagnostics, but a refusal before authority neither is decided by them
nor returns or retains them, and its reason does not render a malformed coordinate's value. The in-process representation carries both halves
separately (`epochForCurrency`/`baseForCurrency`, each the well-formed value or `null`) alongside the
atomic full claim used for the accepted-content identity. Scope is still required alongside the grant;
replay and conflict precede authority because they answer from retained evidence without accepting
anything. An accepted Outcome acknowledges the whole
reserved batch, installs the progress under revision base + 1, records each Emission, records the
typed result (`kind: "completed"` or `"failed"`) for `complete`/`fail`, resolves the exchange and moves
the Execution to `READY`, `COMPLETED` or `FAILED`; at `complete`/`fail`, every Event still
unacknowledged receives a terminal disposition in the same decision. The answer, `OutcomeAccepted`,
carries the `outcome_acceptance` receipt and the decision's lists; inspection adds `acknowledged`,
`terminalDispositions`, `emissions`, `result`, `exchanges` (resolved exchanges with their delivery
attempts, each naming its `activationId`/`writerEpoch`), `recoveryHolds` (each with its reason and
`permittedNextActions`) and `recoveryHistory` (accepted recovery/control decisions retained after the
hold changes or disappears).

`requestTakeover(caller, executionId, { activationId, writerEpoch })` advances the named current epoch
by one within the same exchange and delivers the same Activation at the new epoch, but only for a
control-authorized caller (`AuthenticatedCaller.controlScopes` contains the Execution's scope;
otherwise `unauthorized_control` with no state change) and only when the Driver's
`isSafeToReplace(currentActivation)` returns exactly `true` (otherwise `unsafe_replacement`).
Because that callback can synchronously reenter the coordinator, the Kernel revalidates the same
unresolved exchange, current epoch, and hold state after it returns and before committing, with no
further reentrant code in between; a nested takeover, resolving Outcome, terminal end, or newly
established code hold makes the outer request refuse (`stale_exchange`, `no_unresolved_exchange`,
`terminal_destination`, or `recovery_held`) with no orphan receipt, extra delivery, or overwritten
evidence. At most one takeover commits per request. The [entry copy](#host-inputs-host-input-01)
supplies the caller and request. `TK-HOLD-NS` changes the host namespace in the Driver callback
and both hold records still name A. `TK-REQ-MUT` changes the host Activation ID and writer epoch
in that callback and compares the result with the unmodified run.
Kernel fencing rejects later writes from the superseded attempt but does not itself stop or exclude
superseded native work; the Driver's exclusion or refusal is what establishes that precondition
(`identity.md#writer-epoch`, `recovery.md`, `driver.md`, `kernel.md`).
`recoverExecution(caller, executionId, { activationId, available })` compares the exchange's pinned
Definition revision, Runtime contract revision and progress codec with the declared
`available.definitionRevisions`, `runtimeContractRevisions` and `progressCodecs`, and holds the
exchange (`RUNNING`, `recoveryHolds` naming what is missing and what may be done next) or clears that
hold; it requires control authority (`unauthorized_control` otherwise). Each accepted decision that
enters, updates, or clears a hold appends one frozen `RecoveryHistoryRecord` (actor, authority,
exchange/epoch causation) to `recoveryHistory`.
`reportProtocolFailure(caller, executionId, { activationId, writerEpoch, diagnostic? })` holds the
current attempt's exchange because its response could not be classified; it requires control authority
and appends to `recoveryHistory` on entry. Redelivery is refused while
any hold stands, takeover while a code hold stands; a takeover clears a protocol-failure hold (recorded
as `cleared_by_takeover`), and an
accepted Outcome of the current attempt resolves the exchange and ends its holds (recorded as
`ended_by_outcome`). Idempotent duplicates (`changed:false`) append no history. Each history record
owns exactly its fields; only a `cleared_by_takeover` record owns `resultingEpoch`, and no record
holds a caller-owned object. Each of the three controls builds its whole decision (hold, history
record, takeover receipt/Activation/grant, answer) from Kernel data before changing anything, then
applies it ([correction DEC-9](work/K1.2-correction-01/contract.md)).

These are this in-process binding's choices where the architecture leaves the representation open
(`mental-model/rewrite-index.md` §4):

- **Writer epoch** (`concepts/identity.md#writer-epoch`): an integer, 1 at each new exchange, advanced
  by exactly 1 per accepted takeover. Epochs are not comparable across Activation IDs.
- **Outcome-acceptance transaction** (`mechanisms/execution-cycle.md#atomic-decisions-across-the-system`):
  one synchronous call on the single-threaded coordinator. Every caller-owned field is observed first,
  every retained decision record the acceptance needs — receipt, Emissions, result, dispositions,
  resolved exchange, Outcome decision, hold-ending history records, and the retained accepted-Outcome
  wrapper binding the captured identity to the decision for replay — is then built from Kernel data
  only, and only then is accepted state mutated by inserting those prebuilt records — the
  Outcome-acceptance receipt's position is read while building and committed with the rest of the
  decision, so no acceptance index advances before the records are complete — through
  load-time primitives with no caller code between first check and last mutation; the apply phase
  constructs no retained record, and the only post-mutation construction is the returned answer
  projection, which is not retained state. A
  getter that reenters the Kernel is ordered before the decision's checks. Atomic within the process,
  not durable.
- **Plans and one state owner** (COORD-REFACTOR-01; same owner): the coordinator never writes accepted
  state. It reads Executions through read-only readers and hands each decision to `KernelState`
  (`state.ts`) as one frozen, data-only member of the closed [Plan union](../../packages/kernel/src/plan.ts).
  The state owner checks the plan's basis and prepares its records before committing the arm's writes.
  Creation requires basis zero and an unused creation key. Changes to an existing Execution use its
  version. A policy change uses the scope version and a dispatch claim uses the coordinator epoch,
  so both can precede the first Execution. Admission also checks the scope version and dispatch epoch.
  Planners bind the basis after their last callback. The owner refuses stale plans and advances
  the affected version or epoch on commit. Driver delivery runs after `apply` and each Driver
  report forms its own settlement plan. Behaviour without engine faults is unchanged. One bounded
  exception ([owner choice 01](work/COORD-REFACTOR-01/owner-choice-01.md)): a decision or report whose
  build faults commits nothing, so a faulting `dispatch` or `submitInput` consumes no acceptance position
  or Activation ID, and a faulting `failed(reason)` or `delivered()` leaves its row pending for a later
  report; `fault-paths.test.ts` pins each path. A fault in a commit's own publications leaves what it left
  before: the Execution map is also the listing, so an Execution is listed exactly when it can be found
  (`creation-faults.test.ts`). Structural evidence: the module rules in
  `kernel-state-ownership.test.ts`, the planner, arm-commit and writer checks in `control-commits.test.ts`,
  the plan and view witnesses in `state-plans.test.ts`, the pinned type diagnostics in
  `state-types.test.ts`, and the registered bypass mutants (`state-owner.*`). Choosing the right plan
  remains a semantic claim of the oracle and the tests (017 L-15).
- **Recovery-control transaction** (same owner; [correction DEC-9](work/K1.2-correction-01/contract.md)):
  `recoverExecution`, `reportProtocolFailure` and `requestTakeover` observe the request, check
  accepted state, then build every record and the answer from Kernel data. The apply phase appends
  the prebuilt records first, then performs plain writes of Kernel-owned fields; nothing is built,
  read from the caller or run between the first and last mutation. For hold entry, update and
  declaration clear the only call in the apply phase is the history append, which comes first, so no
  fault separates a hold change from its record. A takeover's receipt position is read while
  building and committed with the rest; its two appends carry the Outcome transaction's narrower
  claim (no caller code or read between them). Every refusal record is built and appended before its
  Execution's refusal index advances. Evidence (contract revision 10): a fault-injection sweep throws
  at each call of a built-in method the zone captured at load, one call per run, in the 66 scenarios
  the contract lists (14 of `recoverExecution`, 12 of `reportProtocolFailure`, 17 of `requestTakeover`,
  five of them after a Driver safety callback that decides first, and 23 of Outcome acceptance). Each
  run must equal one permitted complete decision: its returned value, whole view, next refusal and
  acceptance positions, and what the setup attempt's grant can still do. The delivery and apply-window
  exceptions are admitted only for a fault its own stack locates at the declared statements. The
  uninjected decision is itself checked: a refusal, an idempotent answer or an exact replay against the
  no-call state (after a safety callback, the state its decision leaves), and an accepted answer
  against the state it leaves. Each of the 57 exits the sweep finds in the
  source (every `return` of the four methods, and every refusal `return` of the helpers they call) is
  taken by a scenario. The scope is those scenarios and the operations the sweep intercepts; faults
  inside a safety callback and engine faults in allocation or property access stay outside the claim.
  `fault-oracle.test.ts` holds the sweep checker's negative controls, and a mutant of each of its
  comparisons shows that comparison is needed. Since COORD-REFACTOR-01 the swept commits are the end of
  the owner's Outcome and takeover arms, and the sweep locates them there. `control-commits.test.ts` is a
  static regression guard for accidental forms in the planners and the owner's arms, with known gaps (a
  default parameter that supplies a Kernel object, a local named `undefined`); it is not a proof.
- **Ambient reads** ([correction DEC-8](work/K1.2-correction-01/contract.md), narrowed by HOST-INPUT-01):
  the zone reads no member its object may not own. Kernel records own every declared field. Callers and
  host-entry requests are not read after entry at all: each public entry copies them first, as plain
  data, and refuses an inherited declared member instead of resolving it, so the ambient-prototype stop
  is part of the copy ([Host inputs](#host-inputs-host-input-01)). An optional member of a trusted host
  object that is neither a caller nor a request (`mailboxCapacity`, `emissionsPerOutcome`, the Driver's
  `isSafeToReplace`) is still resolved on the host object or its own prototype chain and never answered
  by `Object.prototype` or `Function.prototype`. The poisoned-prototype sweep compares traced
  calls against the unpoisoned run and checks for accessor calls from zone frames. It covers
  the paths reached inside its windows on Object, Function, Array and String prototypes.
  The separate catalog handles descriptor fields. The sweep cannot detect a presence check using `in` alone.
  [The preload](../../packages/kernel/tests/sweep/preload.ts) wraps coordinator methods and,
  for selected direct imports, construction and exported functions. The ingress trace includes
  `new ExecutionCoordinator`, `index.isTerminal` and `envelope.acceptIdentityText`.
  The host-input cases and schema traces show coordinator methods only. The reads test loads
  a separate marked graph and opens no windows. Direct copier calls and Effect facade methods
  open no windows of their own. They can still run inside a surrounding window. In
  [review 02's sample](work/HOST-INPUT-01/review-02/poison.mjs), 54 takeover copies ran inside
  and 54 outside. All 98 rule copies and both rule TDZ copies ran outside.
  `ambient-reads.test.ts` is a static
  regression guard for accidental forms (an allowlisted syntax and a reasoned inventory of accesses),
  with known gaps (a member introduced through a partially declared or nested type assertion or
  predicate); it is not a proof.
- **Per-entry disposition storage** (WS §3 "Left open"): each mailbox entry holds its own frozen
  disposition, `queued`, `acknowledged` (naming the acknowledging Activation) or `terminal` (with its
  reason).
- **Takeover evidence**: a takeover re-records the dispatch intent's current attempt and mints a
  `dispatch_intent` receipt; it introduces no new receipt boundary. It also mints the new attempt's
  submission grant and retires the old one.
- **Submission authority** (`execution-cycle.md`, `identity.md`, `evidence.md`): one frozen
  `SubmissionGrant` per writer-epoch attempt, handed to the Driver with the Activation and required
  back by reference identity on `submitOutcome` (`unauthorized_submission` otherwise); never
  inspected; redelivery preserves it, takeover replaces it. Not K2 policy — one unforgeable
  reference per attempt.
- **Emission and result identity**: `emission-…` and `result-…` IDs are packed from the Execution ID,
  the Activation ID and, for an Emission, its key, so a replay cannot mint another and no identity
  reflects activity elsewhere. Output positions, reads and cursors are K4.4's.
- **Declared limit**: `CoordinatorOptions.emissionsPerOutcome`, default 256, an operational bound
  checked before any Emission is read, not a semantic value limit. An omitted limit takes its default
  even when ambient state carries one (correction DEC-8).
- **Control authority** (`evidence.md`, `authority.md`): `AuthenticatedCaller.controlScopes` is the
  separate control power; the three exchange controls require it (`unauthorized_control` otherwise).
  A fresh Outcome requires visibility plus the separate current-attempt grant; `controlScopes`
  is not required and cannot substitute for that grant. A visible grant holder without general
  control authority can submit an accepted Outcome that resolves the exchange and ends its holds.
  Replay/conflict retain the ordering described above. `controlScopes` is copied at entry; one carried
  only by inheritance, even from the host's own prototype, is refused as `malformed_value`
  (HOST-INPUT-01, which narrows correction DEC-8 here).
- **Driver safe replacement** (`identity.md#writer-epoch`, `recovery.md`, `driver.md`): takeover
  advances only on `isSafeToReplace() === true` (`unsafe_replacement` otherwise); Kernel fencing does
  not stop native work. The method comes from the Driver or its own prototype chain, never from a
  built-in prototype, so ambient state cannot establish safety a Driver did not declare (correction DEC-8).
- **Delivery attribution** (`identity.md#dispatch-and-delivery`): each delivery row names its
  `activationId`/`writerEpoch`.
- **Permitted actions** (`evidence.md`): each hold exposes `permittedNextActions` from the same rules
  that refuse the controls (`declare_code_availability`/`request_takeover`/`submit_outcome`).
- **Recovery history** (`state.md#execution-history`, `evidence.md`): `recoveryHistory` retains
  entered/updated/cleared_by_declaration/cleared_by_takeover/ended_by_outcome with an explicit
  `authority` (`control` for checked control power, `attempt_submission` for a grant-authorized
  Runtime proposal that claims no general control power), actor, and exchange/epoch causation;
  duplicates append nothing; no seventh receipt.
- **Retention**: accepted-Outcome records, resolved exchanges, Emissions and results are kept for the
  coordinator's lifetime, so an exact Outcome replay is answered for as long as the coordinator lives.

## Waits, timers and cancellation API

K1.3 implements [waits](../../mental-model/mechanisms/waits.md), the
[three clocks'](../../mental-model/concepts/operations.md#three-clocks) wait and Execution deadlines,
and [cancellation](../../mental-model/mechanisms/lifecycle.md#cancellation-order) in the in-process
binding ([design 01 and its addendum](work/K1.3/design-01.md), [owner choice 01](work/K1.3/owner-choice-01.md)).
Each choice below is this binding's, not architecture ([rewrite-index §4](../../mental-model/rewrite-index.md#4-explicitly-undecided--implementation-owned)).

- **Clock.** `CoordinatorOptions.clock` is a `KernelClock { now(): number }`, a trusted host object
  checked at construction: its own chain, never a built-in prototype, must supply a callable `now`
  (`RangeError` otherwise). A reading is a safe integer of at least 0 on a host-chosen scale
  (milliseconds recommended), from that clock only; no monotonicity is assumed, so a reading that goes
  back only delays an expiry. The Kernel reads it at exactly two points: once per `submitOutcome` whose
  complete capture is an `await` with a deadline (after capture, before the replay lookup and every
  state check, so a reentrant clock is ordered before the decision), and once per `fireTimer` key that
  names an Execution. A reading that throws or is not such an integer is unusable: it refuses an Outcome
  as `clock_unavailable` only when W-2 step 3 decides it, and records a `clock_unavailable` fire.
  Without a clock no deadline is honoured: a wait deadline is refused as `deadline_unsupported`
  (`malformed_envelope`), an Execution deadline likewise at creation (`malformed_value`). The zone reads
  no ambient time; `ambient-time.test.ts` is a bounded syntactic census plus poisoned runtime windows
  ([017](017-known-limitations.md) L-26).
- **Wait declaration** (W-1). `{ step: "await", wait: { dependencies?, subscriptions?, deadline? } }`;
  an alternative is `{ eventIdentity?, kinds?, correlation? }` (AND within, ANY-OF across; one kind is a
  one-element `kinds`), a subscription `{ subscriptionClass }`. Read once at capture. Refused whole as
  `malformed_envelope` with codes `empty_wait` (both lists empty, even with a deadline),
  `empty_alternative`, `empty_kind_set`, `unknown_field`, `unsupported_form` (including a deadline that
  is not a safe integer of at least 0), `missing_field`, the identity-text codes, `deadline_unsupported`
  and `too_many_selectors` (more than 256 selector strings across all lists; each list's length is read
  before its elements). Duplicates, empty-string text and alternatives nothing can match are accepted.
  The Outcome's content identity packs the wait; absent and empty lists pack alike. A wait issue is a
  content issue: it decides a refusal only after the exchange checks and submission authority pass.
- **Eligibility** (W-7). By the trusted source category first: `application_input` matches a
  subscription with an equal producer-declared `subscriptionClass`; `kernel_timeout` matches nothing.
  Dependency alternatives are accepted and retained but no live category reaches them before K2 (L-21);
  `waits.ts` checks their grammar on synthetic facts.
- **Registration** (W-2, in the Outcome decision). Acknowledge the batch; generation g = the
  Execution's accepted-`await` count + 1; a queued Event outside the batch that is eligible retires g at
  once (Event readiness, `READY`); otherwise a due deadline (`now >= deadline`) retires g with its one
  timeout Event at the Outcome's own acceptance position (deadline readiness, `READY`); otherwise
  `WAITING`. `OutcomeAccepted.wait` is `{ generation, result: "waiting" | "woken" | "expired",
  timeoutEventId }` or `null`, retained for replay.
- **Wake** (B-6 path B). An eligible input accepted while `WAITING` retires the live generation in its
  own ingress decision with Event readiness. Input accepted in `READY` or `RUNNING` creates no readiness.
- **Batch selection.** `dispatch` refuses `WAITING` as `not_ready`. With wait-ended readiness it selects
  from the Events queued at reservation by the retired selector: the mandatory member (the earliest
  eligible Event, or the exact timeout Event) first, then the earliest other eligible Events up to the
  bound, presented in acceptance order. The dispatch consumes readiness; redelivery and takeover keep the
  pinned batch. Readiness is one owner field: species, generation, retired selector, timeout Event.
- **Timeout Event.** ID `timeout-` plus the packed Execution ID and decimal generation; kind
  `kernel.wait.timeout`; `sourceCategory: "kernel_timeout"`; payload `null`; `waitGeneration` and
  `deadline`; no Input ID, subscription class or receipt. Minting is never refused by mailbox capacity.
- **Timers.** A deadline takes effect by one of three paths:
  1. **Due at registration.** An accepted `await` whose deadline is already due at the Outcome's one
     clock reading, with no eligible queued Event, expires inside that decision (W-2). It gets its timeout
     Event and deadline readiness, with no host fire.
  2. **Live wait.** A wait left `WAITING` expires only when the host calls `fireTimer` for its key and the
     fire is accepted. An eligible input may wake it first.
  3. **Execution deadline.** Fire-only (owner choice 01): creation never reads the clock, and an Outcome
     or dispatch accepted before the fire wins.

  The Kernel has no scheduler, so the host owns firing: it must pump `pendingTimers`/`fireTimer`, and
  paths 2 and 3 have no instant enforcement (L-22). Without a clock, a deadline is refused as
  `deadline_unsupported`.
  `pendingTimers()` lists `{ executionId, kind: "wait_deadline", generation, deadline }` for each
  `WAITING` Execution whose live wait has a deadline and `{ …, kind: "execution_deadline", generation:
  null, deadline }` for each nonterminal Execution with one, in creation order. `fireTimer(key)` reads
  only the key's own `executionId`, `kind` and `generation`; a descriptive `deadline` is ignored, the
  persisted deadline alone decides. A malformed key or an unknown Execution answers `unknown` and records
  nothing. Otherwise, after one clock reading: a generation never issued, or without a deadline, is
  `stale`; an expired generation answers `duplicate` naming its timeout Event; the live generation of a
  `WAITING` Execution is `clock_unavailable`, `not_due` or `expired` (timeout Event at the next
  acceptance position, no receipt, deadline readiness, `READY`); anything else is `stale`. The
  Execution key is `stale` (none set, or another terminal state), `duplicate` (this deadline already
  cancelled it), `clock_unavailable`, `not_due` or `cancelled`. Every answer but `unknown` appends a
  `timerFires` record. A generation that expired at registration is never listed: its key is formed from
  the accepted decision's `wait.generation`. The entries take no caller (L-25).
- **Cancellation.** `cancelExecution(caller, executionId)`: an invisible Execution answers
  `unknown_destination`; the separate cancel power `AuthenticatedCaller.cancelScopes`, copied at entry with
  the caller, must hold the Execution's scope, else a scoped `unauthorized_control` (neither `controlScopes` nor a submission grant
  cancels); `COMPLETED`/`FAILED`/`CANCELLED` answer `{ changed: false, state, cancellation, result }`.
  Otherwise one cancellation plan: every queued Event, the reserved batch and any timeout included, takes
  the B-5 terminal disposition (`Execution ended as CANCELLED before this Event was acknowledged`); the open
  exchange ends unacknowledged and keeps its delivery log, so a late report settles its own row; a live
  wait retires as `cancellation`; readiness is discarded; each hold gets an `ended_by_cancellation`
  history record with authority `cancellation`; `CANCELLED` at the next acceptance position with no
  receipt. Request acceptance and the terminal transition are one decision.
- **Driver cancellation request** (owner choice 01). After the plan commits, from `READY`, `RUNNING` or
  `WAITING`, for either cause, the Kernel calls the Driver's optional `requestCancellation({ executionId,
  cause, attempt })` once, `attempt` naming the open exchange's current attempt or `null`. It is resolved
  on the Driver's own chain and called with the load-time `Reflect.apply`; its return value is never read
  and a throw from the lookup or the call is contained. A repeated cancellation requests nothing. It is a
  request, never a physical stop (L-20).
- **Execution deadline** (owner decision 1). `CreateExecutionRequest.executionDeadline`, a safe integer
  of at least 0, joins creation content: the creation identity gains a seventh part only when present, so
  identities without one are unchanged, and an added, removed or changed deadline conflicts. Creation
  never reads the clock; a deadline already past still creates a `READY` Execution. An accepted fire
  forms the same cancellation plan with cause `execution_deadline`, the creating producer's namespace and
  the Execution's scope as actor, and the reason `Execution ended as CANCELLED (its Execution deadline
  expired) before this Event was acknowledged`; history authority `execution_deadline`. It mints no
  timeout Event and admits no further Activation; an Outcome or dispatch accepted before the fire wins.
- **Losing Outcomes** (CX-6). After the replay lookup, a proposal on a `CANCELLED` Execution is refused
  as `cancellation_terminal_conflict` with the exact reason `cancellation accepted before Outcome
  acceptance`, whatever its step, epoch, grant or content. A proposal with a usable Activation identity
  and complete content is retained in `losingOutcomes` (Activation, epoch, base, refusal) and indexed by
  Activation and content identity, so an exact retry, even a fresh equal object, returns the same refusal
  object; one without gets an unindexed refusal. `COMPLETED`/`FAILED` keep `terminal_destination`.
- **Other controls after cancellation.** Redelivery answers `no_unresolved_exchange`, as after
  `COMPLETED`/`FAILED`; dispatch, takeover, recovery declaration and protocol-failure report answer
  `terminal_destination`; new input is refused as `terminal_destination` and an exact input retry still
  replays.
- **Inspection.** `ExecutionView` adds `wait`, `waitEndedReadiness`, `retiredWaits` (generation,
  registering Activation, declaration, deadline, `retiredBy`, ending Event), `timerFires`,
  `executionDeadline`, `cancellation` (its facts and the ended exchange's delivery rows) and
  `losingOutcomes`. `MailboxEntryView` and `ActivationEvent` are unions on `sourceCategory`; a timeout
  member has `null` Input ID, subscription class and receipt.
- **State owner.** The plan union grows to thirteen variants (`expiry`, `timer_discard`, `cancellation`,
  `losing_outcome`, with waits added to the Outcome, input and dispatch plans). The **governed fields** are the
  lifecycle state, the registration count, the live wait, readiness, the open-exchange pointer, the
  cancellation record, the retired waits, and the mailbox's entries and their dispositions. Each arm that
  changes one (input, dispatch, Outcome, expiry, cancellation) first builds its **successor**: the record it is
  about to commit, the old record with this decision's governed changes laid over it. It admits the successor
  before its first write, then commits exactly the successor's values; a static rule checks both over the
  source. Creation admits its fresh record before either index publishes it. Admission is evaluated in full on
  every decision. A plan it refuses writes nothing. The successor must satisfy, over the whole next record
  including any entry the decision appends:
  - a terminal state has no queued entry, live wait, readiness or open exchange;
  - `WAITING` iff a live wait, `RUNNING` iff an open exchange, `CANCELLED` iff a cancellation record;
  - terminal dispositions only in a terminal state;
  - the retired and live generations are exactly 1…count, each with its declaration's deadline;
  - timeout entries match deadline retirements one to one;
  - each retirement ends as its cause says;
  - readiness only in `READY`, belonging to the last retirement, whose ending Event is still queued.

  Against the old record:
  - the governed fields of a terminal record never change, and each arm starts from its own states and
    changes only its own fields;
  - a disposition is written once, over a queued entry, never as `queued`;
  - only the Outcome that resolves an exchange acknowledges, only that exchange's batch, and it leaves the
    whole batch acknowledged by its Activation;
  - a retirement keeps its wait's registration facts and takes its arm's cause;
  - an Event or deadline retirement installs readiness, which lasts until dispatch consumes it or
    cancellation discards it;
  - the count rises by one exactly when a registration is created.

  Delivery, takeover and control refuse a terminal record. Settlement, refusals, losing Outcomes and discarded
  timer fires write operational evidence only, and still run on terminal records. These rules relate the
  governed fields to each other. They establish nothing about result, receipt, timeout-ID or cancellation-fact
  content. A commit that a host fault interrupts is outside them (L-28). Which plan an operation forms,
  eligibility, whether a wait wakes, expires or stays live, which Event wakes it, batch selection, positions,
  IDs and refusal precedence stay semantic and test-checked (L-15).
- **Retention.** Retired waits, timer fires and losing proposals are kept for the coordinator's lifetime,
  like refusals (L-24); nothing survives the process (L-19).
- **Evidence.** K13-1 to K13-8 are deterministic Kernel suites. K13-9 is a declared bounded search
  (`packages/kernel/tests/race-search/`): every four-letter word over a 13-letter alphabet from 8 seeds at
  bounds 1 and 2, 456,976 runs compared step by step with a reference model and twelve invariants, plus a
  20,000-word supplementary walk outside the claim (L-26).

## Effect intent API (K2.1, test mode)

K2.1 implements [designs 01 and 02](work/K2.1/design-02.md) under [owner choice 01](work/K2.1/owner-choice-01.md).
Only `createTestEffectCoordinator(options, { adapter, contracts, effectsPerOutcome })` in
`packages/kernel/src/effect-mode.ts` (K2.2b's name for K2.1's `test-admission.ts`) makes an Effect-mode
coordinator. `index.ts` re-exports nothing from it, the package `exports` map reaches only `index.ts`,
and `ExecutionCoordinator` gains no method or option; `packages/kernel/tests/effects-surface.test.ts`
pins the entry's runtime exports, the class's members and the exported declaration surface against
base B. K2.2b removed the test admission (`declareTestAdmission`, its brand and the row's `admittedBy`).
Any `admission` descriptor on the configuration or its host prototypes below the built-in roots
causes a `RangeError`, including a data property set to `undefined`. No getter is needed.

- **Proposals.** `effects` holds `{ proposalKey, family, operation, operationRevision, input }`, and
  (K2.2b) the optional identity-text members `account` and `resourceVersion` ([Admission](#admission-k22b)
  gives their identity encoding). Only `family: "operation"` is captured; `human_input`, `child` and `message` are refused by name
  (`effect_family_unsupported`). Keys are unique per Outcome, `input` is one canonical-bytes root,
  and the count is bounded by `effectsPerOutcome` (default 256, `capacity_exhausted`). A `complete`
  or `fail` proposing Effects is refused (`terminal_step_proposes_effects`; `fail` by owner decision 8).
  Effect issues are content issues, decided and disclosed only after submission authority.
- **Intents.** Each accepted proposal becomes a frozen intent with Effect ID
  `effect-` + `packIdentity([executionId, activationId, proposalKey])` and the Outcome's own receipt.
  Intents and bindings are retained in the accepted-Outcome replay record, so the Outcome commit's
  one replay-index insert installs them; the commit gained no statement.
- **Binding (provisional).** A wait alternative of exactly `{ effect: <proposal key> }` is accepted as
  the inert alternative (all three W-1 fields `null`, which no Event matches) plus an
  `EffectBinding { generation, dependencyIndex, proposalKey, effectId }`. It is not a result-Event
  correlation or a W-1 selector; K2.3 may replace it.
- **Facade.** `inspectEffects(caller, executionId)` (scoped like `inspect`) returns intents, bindings,
  attempts, (K2.2a) validation refusals and (K2.2b) consent decisions and withdrawals.
  `pendingEffects()` and `attemptEffect(owner, { executionId, effectId })` are host entries; K2.2b's
  other entries and the answer order of `attemptEffect` are in [Admission](#admission-k22b). An Effect is
  pending when its Outcome resolved its exchange, its Execution is not terminal and it has no attempt,
  refusal or withdrawal.
- **Attempts.** `effect-attempt-` + `packIdentity([effectId, "1"])`, recorded before the adapter runs,
  one per Effect, never retried. The adapter's `invoke(request, report)` returns `undefined`; the first
  report on that exact row wins and a throw is `failed`. The request carries the intent's `account` and
  `resourceVersion` exactly. K2.2b makes the row the admission record, with its receipt
  ([Admission](#admission-k22b)); `handoff` stays operational only, and `evidence` stays `"none"`
  ([017](017-known-limitations.md) L-49).
- **Completion.** In Effect mode `complete` is refused while any intent exists
  (`completion_obligations_outstanding`); intents survive `fail` and cancellation.
- **Dispatch.** Host-pumped and synchronous. K2.2b defines action-dispatch ownership in
  [Admission](../../mental-model/concepts/actions.md#admission-and-physical-action-attempt) and records
  this binding's domain and representation below ([Admission](#admission-k22b)); persistence is K3's.

## Operation contract (K2.2a)

K2.2a implements [designs A-01 to A-03](work/K2.2/design-a-03.md) and
[addendum 01](work/K2.2/design-a-03-addendum-01.md) under owner choices
[A-01](work/K2.2/owner-choice-a-01.md), [A-02](work/K2.2/owner-choice-a-02.md) and
[A-03](work/K2.2/owner-choice-a-03.md). It closes `OPEN(K2.2)` in
[Operation](../../mental-model/concepts/actions.md#operation). This section is the one document of
K22a-1: the validator, its profile and the enforced subset.

**The validator.** An in-house interpreter for the eleven enforced keywords, independently written in
the private package `@arrokothi/operation-contract` (owner choice A-01, decision 1). No validator is a
dependency, and no validator source is copied or adapted. Profile `arrokothi.operation-contract/k2.2a/1`;
the fingerprint of the tables below (SHA-256 of `subsetDocument()` in `src/contract/subset.ts`) is
`sha256-86433d3554dfa091af0a330abbcf168293fc1cda9d677c3b7a9a1ac5e4285031`. A change to the gate's or the
interpreter's meaning changes the profile tag; `packages/operation-contract/tests/subset.test.ts` pins
both and checks that these tables equal the code's.

**Dialect.** JSON Schema 2020-12. `$schema` is absent or one of
`https://json-schema.org/draft/2020-12/schema`, `http://json-schema.org/draft-07/schema#` and
`https://json-schema.org/draft-07/schema#`, at the root only, with one meaning under all three. All 61
keywords of the 2020-12 vocabularies have a disposition; any other name is refused.

| Vocabulary (meta-schema) | Enforced | Annotation | Dialect | Refused |
|---|---|---|---|---|
| `https://json-schema.org/draft/2020-12/meta/core` | | `$comment` | `$schema` | `$id` `$ref` `$anchor` `$dynamicRef` `$dynamicAnchor` `$vocabulary` `$defs` |
| `https://json-schema.org/draft/2020-12/meta/applicator` | `items` `additionalProperties` `properties` | | | `prefixItems` `contains` `patternProperties` `dependentSchemas` `propertyNames` `if` `then` `else` `allOf` `anyOf` `oneOf` `not` |
| `https://json-schema.org/draft/2020-12/meta/unevaluated` | | | | `unevaluatedItems` `unevaluatedProperties` |
| `https://json-schema.org/draft/2020-12/meta/validation` | `type` `enum` `maximum` `minimum` `maxLength` `minLength` `maxItems` `required` | | | `const` `multipleOf` `exclusiveMaximum` `exclusiveMinimum` `pattern` `minItems` `uniqueItems` `maxContains` `minContains` `maxProperties` `minProperties` `dependentRequired` |
| `https://json-schema.org/draft/2020-12/meta/meta-data` | | `title` `description` `deprecated` `examples` | | `default` `readOnly` `writeOnly` |
| `https://json-schema.org/draft/2020-12/meta/format-annotation` | | | | `format` |
| `https://json-schema.org/draft/2020-12/meta/content` | | | | `contentEncoding` `contentMediaType` `contentSchema` |
| `https://json-schema.org/draft/2020-12/schema` (compatibility) | | | | `definitions` `dependencies` `$recursiveAnchor` `$recursiveRef` |

| Keyword | Allowed on | Value |
|---|---|---|
| `type` | object, array, string, number, integer, boolean | type-name |
| `properties` | object | schema-map |
| `required` | object | distinct-declared-names |
| `additionalProperties` | object | boolean |
| `items` | array | schema |
| `maxItems` | array | non-negative-integer |
| `minLength` | string | non-negative-integer |
| `maxLength` | string | non-negative-integer |
| `enum` | string, enum | non-empty-distinct-strings |
| `minimum` | number, integer | number |
| `maximum` | number, integer | number |
| `title` | any | string |
| `description` | any | string |
| `$comment` | any | string |
| `examples` | any | array |
| `deprecated` | any | boolean |

- **Value rules.** A schema node is a JSON object. `type` is one string (`"null"` and arrays are
  `unsupported_form`) and the root's is `"object"`; without `type`, a node with `enum` is a bare-enum
  node (`enum` in the table). `required` names distinct own members of the sibling `properties`;
  `additionalProperties` is a boolean (a schema value is `unsupported_form`); `items` is one schema node
  and an array node needs it; `enum` is not combined with a length. Property names, and everything under
  `examples` and `enum`, are data. Contradictory bounds are accepted: nothing passes.
- **The gate's order.** Depth-first. At each node: the node must be an object; then its members in
  `Object.keys` order, each member's own refusal before its subschemas (placement is judged against the
  node's kind when its `type` is valid or it is a bare-enum node); then a missing `type`, a root bare-enum
  node and a missing `items`. Codes: `unsupported_keyword`, `unsupported_dialect`, `unsupported_form`,
  `malformed_keyword`, `misplaced_keyword`, `missing_keyword`, `conflicting_keywords`, `root_not_object`.
- **The interpreter.** Own members only (`hasOwnProperty`, `Object.keys`), so `__proto__`,
  `constructor` and `toString` are ordinary names. `type` first; then object: `required`, `properties`,
  `additionalProperties: false`; array: `maxItems`, `items`; string: `minLength`, `maxLength` (code
  points), `enum`; number: `minimum`, `maximum` (inclusive). `integer` is a number with no fractional
  part. The first failure ends the check. It reads no clock, randomness, locale, regular expression or
  network, and resolves no reference.
- **Bounds.** At most c·V + O·(P+R) + M + A + T·E + U·(1+E) steps (addendum 01 §2): finite and
  deterministic within the core limits (about 8.6 × 10⁹ at most), not small. No index or fuel limit.
- **Diagnostics.** One issue per refusal: `<code> <exact|abbreviated> <location>`. The location is a
  JSON Pointer, cut to its first 255 scalar values and marked `abbreviated` beyond 256; a refusal of the
  bytes names the whole document (the empty pointer); identity arguments are `@operation` and
  `@revision`; MCP locations are `@connection`, `@listing` and `@binding/<i>`. No instance value appears.

**The catalog.** `createOperationCatalog()` returns `declare(operation, revision, schema: Uint8Array)`,
`retire`, `check` and `inspect`. A declaration checks the two identity arguments, then the bytes through
`validateCanonicalBytes` (one snapshot, copied with captured intrinsics), then the gate. Its contract is
`sha256-` of the profile tag, a NUL, the length-prefixed `operation` and `revision`, and the canonical
bytes. An identical re-declaration returns the same contract; other bytes are `revision_conflict`; a
retired revision stays retired (`revision_retired`). `check` answers `unknown_operation`,
`unknown_revision` or `retired_revision` first, then parses the Kernel's canonical input text with the
same strict parser and answers `valid` or `invalid_input` with one issue.

**Admission (Kernel).** `packages/kernel/src/operation-port.ts` (internal) defines the synchronous,
verdict-only `OperationContractPort`, required by `createTestEffectCoordinator`; `check` is read once at
installation. `attemptEffect` calls the port once per attempt, under the per-Effect guard (K2.2b dropped
K2.2a's second check with the test admission, owner choice B-01 Q4: nothing foreign runs between the
check's answer and the commit). An unusable answer (a throw, a Proxy, an accessor, an unknown verdict, a
non-text contract, more than 8 issues or one over 512 scalar values) is `contract_unavailable` and
records nothing. A refusal verdict is recorded once, after the K1.2-DEC-19 re-check, as
`{ effectId, verdict, contract, issues }`: permanent, never attempted, not pending, with no receipt or
acceptance position (017 L-49). A `valid` answer's contract is the one the admission commit records and
consent is keyed by ([Admission](#admission-k22b)). The adapter still receives the intent's own input.

**Producers.** `@arrokothi/operation-contract/stock`'s `stockSchema(objectSchema)` projects a core
`ObjectSchema` to bytes through two SDK captures, carrying values verbatim and sorting `required` by
UTF-16 code units; it no longer claims to equal core's `toJsonSchema`. `@arrokothi/integration-mcp/contract`'s
`mcpToolSchemas(client, bindings)` accepts only the `2026-07-28` era, makes one validated `tools/list`
request (a cursor is `listing_paginated`), refuses a bound Tool's output schema, and returns each
binding's original `inputSchema` bytes with a content revision, or one refusal and none.

## Admission (K2.2b)

K2.2b implements [design B-01](work/K2.2/design-b-01.md) under [owner choice B-01](work/K2.2/owner-choice-b-01.md)
and design check B-01's required changes. Everything here sits behind the internal factory
([Effect intent API](#effect-intent-api-k21-test-mode)). `index.ts`, the package `exports`,
`ExecutionCoordinator`'s members, `AuthenticatedCaller`, `Receipt` and `ReceiptBoundary` are unchanged,
and the public entry and the SDK still refuse Effects. `packages/kernel/src/admission.ts` holds the rule
type, its validation and the decision; it imports only Kernel modules, and no policy port exists.

**Accepted facts.** Each is a plan the state owner applies:
- a policy ledger per authority scope, `{ version, rules }`, changed only by the host entries
  `addPolicyRule` and `removePolicyRule` (`policy_change`). Its version advances by one per accepted
  change in that scope only, so no scope's version reveals another's activity;
- consent decisions and withdrawals, in the Execution record (`consent_decision`, `action_withdrawal`).
  Each takes the Execution's next acceptance position and mints no receipt;
- the coordinator's dispatch fence `{ epoch, owner }`, replaced whole by `claimDispatch`
  (`dispatch_claim`);
- the admission: the attempt row of `action_attempt`, with an `effect_admission` receipt.

**`attemptEffect(owner, key)`, in order.**
1. A key whose copy refuses answers `unknown_effect` before the owner check. In
   `C07-stale-proxy-key` the key itself is a Proxy. Its traps stay silent and the observed
   state is unchanged. A successful copy reaches step 2, even when an individual field holds
   a Proxy copied as a scalar marker. The [examples probe](work/HOST-INPUT-01/review-03/probe.mjs)
   shows that case with a superseded owner. It answers `stale_dispatcher`, as does the plain
   key in `C07-stale-plain-key`.
2. `stale_dispatcher` unless `owner` is the current dispatch owner.
3. `unknown_effect`, `execution_ended`, `not_committed`, `already_attempted` (with the original attempt
   ID and the same receipt object), `refused` (from the validation record), `withdrawn`, then
   `admission_in_progress`.
4. The one contract check (foreign point C): `contract_unavailable`, or K2.2a's recorded refusal.
5. The commit, with no foreign code in it: steps 2 and 3 again (K1.2-DEC-19), then the policy decision
   over the scope's ledger as it now stands (`denied { policy, rules }`), then, when an attenuation
   requires it, the consent for (Effect ID, the check's contract): `consent_required { contract }` or
   `consent_denied { position }`. These answers record nothing. Otherwise the admission row and its
   receipt are applied.
6. The adapter's `invoke` (foreign point I), from that one call site.

**Rules and the decision.** One policy contract, `arrokothi.policy/k2.2b/1`; a rule naming another is
refused when added (`unknown_policy_contract`), so allows of two contracts never meet. A rule is
`{ ruleId, contract, scope, kind, operation, accounts?, revisions?, consent? }`. `kind` is `allow`,
`deny` or `attenuate`. On an allow or a deny, `accounts` narrows what the rule matches; on an
attenuation it lists the accounts a request must name. `revisions` and `consent: "required"` belong to
attenuations only, and an attenuation needs at least one constraint. The facade snapshots a rule once
(HOST-INPUT-01, design 01 §8.11), and `readPolicyRule` validates the snapshot, never the host object.
Rules are read from own data members of a non-Proxy object; a declared member carried only by
inheritance is `unsupported_form` at the member. A Proxy prototype is `unsupported_form` at `""` only when
the lookup of a declared member the rule does not own, optional ones included, reaches it: a rule that
owns all eight members is read whatever its prototype, and the same rule without `consent` is refused. At the
K2.2b base a rule inheriting only `accounts` read as unconstrained and installed an allow for any account;
the snapshot refuses it (`PG-SHAPE.accounts-inherited`). A throw while the snapshot is taken still answers
`unsupported_form` at `""`. Rules are kept as frozen copies, with lists of distinct identity text stored
sorted. The refusal codes are `unsupported_form`, `accessor_member`, `unknown_member`, `missing_member`,
`invalid_text`, `invalid_kind`, `invalid_list`, `invalid_consent`, `misplaced_constraint`,
`no_constraint` and `unknown_policy_contract`, each with the member's path. An identical re-add answers
`changed: false` at the same version; other content under the same ID is `rule_conflict`; removing an
unknown ID is `unknown_rule`. The decision, for the intent's operation, revision and account: a
matching deny is `denied deny`; else no matching allow is `denied no_allow`; else any attenuation the
request fails is `denied attenuation`; else it is permitted, citing every matching allow and every
attenuation, and requiring consent if one of them does. A request with no account is in no list. The
answer is a function of the rule set, never of insertion order, and the cited IDs are sorted by UTF-16
code units. `inspectPolicy(scope)` returns the version and the rules sorted by ID.

**Consent.** `decideConsent(approver, { executionId, effectId, contract, decision })`. The internal
`Approver` adds `approveScopes` to `AuthenticatedCaller`; the approver and the request are copied at entry
(HOST-INPUT-01). Answers, in order:
- the entry copy's `malformed_value` refusal, recording nothing ([Host inputs](#host-inputs-host-input-01));
- the unknown-destination refusal, identical to a missing Execution's;
- `unknown_effect`, `not_authorized` (visibility without the approve power), `malformed_request`;
- a repeat for the (Effect ID, contract) pair returns the original record, the same object, whatever its
  decision. The first decision is final, so a denial cannot later become an approval;
- `execution_ended`, `not_committed`, `refused`, `withdrawn`, `already_attempted`, recording nothing.

The record names the approver's namespace and copies the operation, revision, account, resource version
and input of the Effect. One yes covers one Effect: an Effect with other arguments, revision, account or
resource version is another Effect. The Kernel binds only the decision it is sent, for the contract it
names. Trusted approval ingress validates the exact request first: an attempt whose check answered
`valid` names that contract in `consent_required`. The Kernel does not prove what a person saw. After an
approval, the next attempt calls the port again.

**Withdrawal.** `withdrawEffect(caller, { executionId, effectId })` needs visibility and the cancel power
(`cancelScopes`). Answers, in order: the entry copy's `malformed_value` refusal; the unknown-destination
refusal; `unknown_effect`;
`not_authorized`. A repeat returns the original withdrawal. If admission won, the answer is
`may_have_acted` with the original attempt ID and receipt even after termination. This writes nothing
([owner choice B-02](work/K2.2/owner-choice-b-02.md), decision 2). With neither record, check
`execution_ended`, `not_committed`, then `refused`. Otherwise the withdrawal is permanent and removes
the Effect from pending work. A live attempt under current ownership then answers `withdrawn`.
Ordinary input, such as a correction message, withdraws nothing.

Consent and withdrawal use the [entry copies](#host-inputs-host-input-01) of the actor and
request or key. `ATTR-LATE` changes the actors after the calls and checks the original
attribution on repeat and inspection. The static late-read controls are MF-1b and MF-1e.

**Dispatch ownership.** This binding's answer to the
[`OPEN(implementation)` marker](../../mental-model/concepts/actions.md#admission-and-physical-action-attempt):
- one dispatch domain per coordinator;
- the fence is `{ epoch, owner }`, with `epoch` 0 and no owner before the first claim;
- `claimDispatch()` advances the epoch by one and returns a fresh frozen `DispatchOwner`, compared by
  object identity. Only it supersedes an owner.

The owner is checked at entry and at the commit. The plan names `dispatchEpoch`, and the apply arm
writes nothing unless that epoch is current. The fence is in-memory and independent of the writer epoch
(017).

**The record and the receipt.** The admission row is `{ attemptId, effectId, ordinal: 1, contract,
dispatchEpoch, policy: { scope, version, allows, attenuations }, consent: { position } | null, receipt,
handoff, failure, evidence: "none" }`. `dispatchEpoch` is host-only; it is not in the view. The receipt is
an internal `AdmissionReceipt` `{ boundary: "effect_admission", token: "adm:<executionId>:<position>",
position }`, minted only by `mintAdmissionReceipt`. It stays on the attempt in `inspectEffects`.
The public `ExecutionView.receipts` lists only public boundaries.

The apply arm re-asserts each check and writes nothing if one fails:
- the Execution is not terminal and the intent is committed;
- there is no attempt, refusal or withdrawal;
- the epoch is current, and the scope's version equals `policy.version`;
- a cited consent is this Effect's approval under this contract, at that position;
- the receipt takes the next position.

K2.1's decision 9 is amended (owner choice B-01, decision 3): an admission takes exactly one acceptance
position and one receipt, after the Outcome and any consent decision, and before later input. Adapter
reports and duplicate attempts take none, and K2.2a's validation refusal keeps neither.

**The coordinates' identity encoding (DB01-CHK-01).** Base B's four-field Effect packing in
`captureOutcome` is unchanged. Only when some Effect names an `account` or a `resourceVersion` is one more
part appended to the Outcome identity: `effect-coordinates`, then for each Effect its index and, for each
coordinate, a tag (`absent` or `present`) and its text. An Outcome naming neither therefore packs
byte-identically to base B. The SHA-256 of six such identities is pinned (manifest rows `CI-B.*`), and no
K0, K0-candidate, K1 or K2.1 identity fixture changed. An own coordinate must yield identity text on its
single read. A supplied `undefined` is malformed. Absence differs from every text, including empty
text. Each coordinate stays with its own Effect. Changed coordinates under an accepted Activation
are a `duplicate_conflict`. The values are stored and forwarded exactly; the operation schema and its
contract still cover `input` only.

**Work bound.** Count Kernel operations with expected map lookup and amortized array append
(017 L-06). Exclude foreign work in getters, the port (L-51) and the adapter, including nested calls,
which count separately. Use the largest sizes reached during the call.

- H accepted Outcomes, including those with zero Effects, N intents, A attempts, F validation
  refusals, W withdrawals, C consent decisions and B wait bindings per Execution.
- D active contract-check guard frames across the coordinator, including other Executions.
- R rules in the scope with at most a accounts and v revisions per rule, including the proposed
  list sizes when adding. K counts own keys enumerated on a supplied rule, even if malformed.
- S counts the entry copy of the caller or approver and the caller visibility and power entries scanned.
  A copy's cost is its descriptor queries: one per declared member of each holder it reaches, plus one
  per prototype walked for a member that is not owned; one `length` and one query per element of each
  list; for a rule, one per own key (HOST-INPUT-01).
- P counts the same copy cost for every other copied argument: a key, a request or a rule. A key,
  request or rule can carry a prototype chain of any depth at fixed other sizes, so an entry that copies
  one has a P term. `host-input-reads.test.ts` pins these counts at depths 0, 1 and 32.
- L is at least one and covers the longest text examined or built in UTF-16 code units, including
  supplied keys, diagnostics before rejection, rules, contract text, packed guard keys and derived IDs.
  A trusted namespace has no semantic length cap. Engine allocation limits still apply.

Each `intentOf` first visits H Outcomes and copies N intent references before searching them.
A successful attempt collects five times across entry, request construction, recheck, decision
and apply. At fixed N = 1, adding 0, 16 or 64 empty Outcomes gives 5, 85 or 325 visits.
The guard compares up to D keys. The decision scans the rules and lists, then insertion-sorts
the cited IDs. Reading a port answer includes validating up to eight issues, each limited to
512 scalars on success. The upper bounds include work when lists are empty.

| Entry | Kernel work |
|---|---|
| `attemptEffect` | O(P + H + (1 + N + A + F + W + C + D + R·(1 + a + v) + R²)·L) |
| `decideConsent`, `withdrawEffect` | O(P + H + (1 + S + N + A + F + W + C)·L) |
| `pendingEffects` | O(1) plus O(H + (1 + N·(1 + A + F + W))·L) per Execution, including listing and lookup |
| `inspectEffects` | O(H + (1 + S + N + B + A + F + W + C)·L) |
| `addPolicyRule` | O(P + (1 + K + a² + v² + R·(1 + a + v))·L) |
| `removePolicyRule`, `inspectPolicy` | O((1 + R)·L) and O((1 + R²)·L) respectively |
| `claimDispatch` | O(1) |

Trusted policy administration controls rule sizes. Accepted-value limits and `effectsPerOutcome`
constrain Runtime proposals per Outcome. They confer no policy authority and cap neither retained
history nor coordinator nesting. There is no index for intents, fuel limit or timing guarantee (L-58).

**Entries.** Host entries, with no caller: `pendingEffects`, `attemptEffect`, `claimDispatch`,
`addPolicyRule`, `removePolicyRule` and `inspectPolicy`. Caller entries: `inspectEffects`, `decideConsent`
and `withdrawEffect`.

**Tests.** The committed case manifest `packages/kernel/tests/admission-cases.json` (248 rows: this text
said 220 where the file at the K2.2b release had 240, and HOST-INPUT-01 adds eight `PG-SHAPE` rows) runs
through five runners, `admission-{matrix,policy,consent,record,ablation}.test.ts`, each closed by an
executed-set guard. The fault sweep adds eleven K2.2b scenarios, judged by their complete decisions.

## Host inputs (HOST-INPUT-01)

**The copy.** Of 13 coordinator methods and 9 Effect facade entries, 19 take host inputs.
Their first statement calls the copier in `packages/kernel/src/host-input.ts` once with those
arguments. The 17 with a refusal branch return a failed copy in their own channel immediately.
The other two copy only scalars. Private consumers take frozen, branded copies.

- The reader visits arguments left to right and declared members depth first. An own descriptor
  ends the lookup. For a missing member the walk stops before the captured Object, Function,
  Array and String prototype roots. The policy snapshot first checks form and own keys in
  own-key order. See [admission](#admission-k22b) for rule errors.
- Caller and approver snapshots require a string namespace and non-Proxy arrays of own string
  elements for supplied lists (`scopes` is required). Dense arrays need no prototype lookup.
  Request fields retain their own content checks.
- For request scalar fields, `scalarMember` passes the value to `scalar` in `host-marker.ts`, which
  returns primitives directly and constructs frozen markers for objects and functions.
  This describes the code path. The hold in `C07-diagnostic-proxy` alone cannot distinguish
  a marker from `undefined`.
- `bytesOf` wraps the copy result for authority context, payloads and recovery lists.
  `C02-bytes-owned` overwrites the original payload and parses the original content from
  the copy. `C02-payload-proxy` and `C02-authority-proxy` check `unsupported_form` at their
  respective content decisions. The generated byte twins do not compare specific issues.

**Refused shapes.** The reader refuses a Proxy holder, an accessor on a declared member,
a declared member found only by inheritance or a Proxy prototype reached during lookup.
An actor also fails for a non-string namespace, a malformed list (including a Proxy or
a hole) or a non-string element. The first violation is tested at the shared reader by
`C07-first-member` and `C07-first-argument`, and at the rule snapshot by
`R01-rule-accessor-before-unknown` and `R01-rule-unknown-before-accessor`.

A policy list has a separate content check. For example, a Proxy supplied as the value of
`accounts` yields a successful snapshot with `{ present: true, value: null }` in
[the examples probe](work/HOST-INPUT-01/review-03/probe.mjs). The facade returns
`invalid_list` at `accounts`. An accessor on the rule's `accounts` member itself instead
fails during the snapshot.

**Channels.** A failed copy has the following answers.

- Result entries return `malformed_value` at position 0 without an Execution ID. The reason
  is `host input <path> <shape>; the Kernel accepts plain data only`. Paths start at
  `caller`, `approver`, `request`, `report`, `options` or `key`. For example, withdrawal can
  report `key.effectId`.
- `visibleExecutions` throws a `TypeError`. `fireTimer` returns `{ result: "unknown", reason:
  "malformed timer key" }`. `attemptEffect` returns `unknown_effect`. `addPolicyRule` returns
  `{ accepted: false, code, path }` with the snapshot's code and path.

The two scalar-only entries are outside the generated refusal set. For a Proxy scope,
`removePolicyRule` returns `invalid_text` at `scope` (`C03-remove-scope-proxy`) and
`inspectPolicy` throws `RangeError` (`C03-inspect-scope-proxy`). An absent request follows
the missing-field path. The absent ingress test in `ingress.test.ts` compares `null`
with an unknown destination and checks `unknown_destination`, position 0 and no Execution ID.

**Later changes to host data.** In addition to the takeover and attribution rows above,
`OUT-ID-SCOPES` replaces the caller's scopes from the Runtime envelope's Execution ID getter.
Visibility follows the copy. `OUT-NS-LATE-GETTER` and `OUT-NS-LATE-CLOCK` change the namespace
during submission. Both hold endings retain the entry namespace. `ATTR-LATE` also checks
cancellation attribution. The entry guards detect late host reads in cancellation (MF-1a),
consent (MF-1b), attempt (MF-1c) and withdrawal (MF-1e).

**What is not copied.** Kernel capabilities (`SubmissionGrant`, `DispatchOwner`) are compared by identity.
The Runtime's Outcome envelope keeps its own capture rules. `dispatch`'s `DispatchOptions` is copied;
`CoordinatorOptions`, the Driver, the clock, ports and configuration keep correction DEC-8's rule.

**No catch-all.** Only the policy-rule snapshot has a `try`. A descriptor query that throws escapes the
other entries before any state is read. `inspect` shows it: a module namespace whose exported binding is
still uninitialized throws its `ReferenceError` (`R2-inspect-tdz`). The other entries share it by structure,
since R2 makes the copy their first statement, outside any `try`. The snapshot alone keeps a contained
failure: for the same namespace `addPolicyRule` answers `unsupported_form` at `""` (`R2-rule-tdz`). Such an
object is outside the guarantee (017 L-60).

**Static rules.** `checkEntryCopies` in `zone-analysis.ts` (run by `host-input-guard.test.ts`) holds these
rules over the entry table of `host-input-entries.ts`:
- R1: each host parameter is referenced exactly once in the entry body, as the copier's argument.
- R2: the copier call comes first and, where applicable, its refusal return comes second.
- R2b: the parameters are simple identifiers that equal the table row.
- R3: a host type is a parameter type only on a table entry, in `host-input.ts`, or on `mayReachScope`.
- R3b: each private consumer in the handoff table declares its copied type exactly.
- R4: outside `host-input.ts` there is no assertion to a copied type and no spread of a copied value.
- R5: only `effect-mode.ts` calls `effectModeAccess()`.

The claim covers only the declared entries and types (017 L-11). A copier call counts only when its
callee resolves, through an import alias, to that copier exported by `host-input.ts`.
The negative fixtures in `host-input-fixtures.ts` name the rules they must trigger. The legal copy read (MF-1d) and import alias (MF-9a) trigger none.
`types/host-input-copies.ts` declares a brandless twin of every copied
type, and the guard deletes the brand to show that each twin is refused by the brand alone.
`host-input-entries.test.ts` compares the table with the runtime surface by reflection.

**Evidence.** `host-input-cases.json` (73 rows: the HI-3 shapes, the design-check counterexamples, owner
choice 01's actor types and round 2's input-namespace and module-namespace rows) and its runner; the
admission rows above, where the inherited-`accounts` rule is `PG-SHAPE.accounts-inherited`; four
fault-sweep scenarios, each covering one swept control's copy-refusal exit, declared `copyRefused` with
its exact reason. `host-input-schema.test.ts` exercises 17 entries at one ordinary state.

- Adverse cases compare the complete entry answer and, for copy refusals, the direct refusal.
  Five cases per rule list (`accounts`, `revisions`) check the facade's `invalid_list` and path
  without comparing a direct refusal. The test checks zero input getter, setter and trap calls,
  and zero calls to the six counted methods on the Driver, clock, contract port and adapter.
  `Required` checks method presence. It cannot check counter increments or member lookups.
- Each case compares both Execution views, the visible list, pending timers, both Effect views,
  pending Effects, both policy views and the owner's answer for a missing Effect. The next
  claim checks the epoch across the run. In `submitOutcome` the refusal return immediately
  precedes the success path's actor extraction and first envelope observation. The test
  installs getters for all eight envelope members over a Proxy prototype. A descriptor query
  on the envelope itself can escape those counters.
- Fresh-state twins compare all-own holders and dense **actor** lists over Proxy prototypes
  with the plain answer (`C01-caller-proxy-prototype-all-own`, `C01-dense-proxy-prototype-list`).
  Dense policy lists have no such comparison. Scalar and byte Proxy twins require copy success,
  no `host input ` reason prefix and zero observed input calls.
- The binding compares schema parameter names and order with the entry table. For a full
  plain sample it compares enumerable own string keys on records and classifies positions
  as scalars, arrays, byte wrappers or nested records. It checks record and outer byte-wrapper
  freezes. It omits hidden keys, symbols, member order, list optionality and record gates.
- In [the registry](../../tests/fixtures/packet-tools/mutations.json), `host-input.wrong-channel`
  changes one refusal answer per shaped entry. `host-input.claim-controls` samples Driver safety
  and cancellation calls, envelope reads of `executionId` and `emissions`, owner and visible state
  changes, rule list kinds, holder and list shapes, scalar rejection, nested member drift and
  the outer byte-wrapper freeze. No edit injects a clock, contract or adapter call.

`host-input-reads.test.ts` pins the copy's
descriptor queries. The old→new map
of every changed test is `packages/kernel/tests/host-input-map.json`; its `choice01` inventory lists each
observable change of owner choice 01 with its base answer and the row or test that pins it. Two ablations,
ABL-B15 and ABL-B16, are retired as equivalent, because each moved a read that is now a read of the copy;
R1 fixtures MF-1e and MF-1b catch them. Limits: [017](017-known-limitations.md) (interceptor-backed
objects, the caller handle, callbacks that run host code, and L-09).

## 1. Execution and Harness

**Implemented capability.** Independent Execution identities; lifecycle transitions; serialized
controller Activations; mailbox and cursor; explicit waits; FIFO reference scheduling; terminal
results; cancellation; transactional runtime-store operations; deterministic test clocks/ids.

**Non-obvious invariant.** Definition, Execution, Workflow, Agent, Stage, and function call are
distinct. Only independent runtime identity creates an Execution boundary. One Execution has one
active controller-state writer even when independent work is in flight.

**Target owner.** [Kernel](../../mental-model/kernel.md).

**Representative source.** `packages/core/src/execution/context.ts`, `execution/lifecycle.ts`,
`runtime/harness.ts`, `runtime/activation.ts`, `ports/runtime-store.ts`,
`reference/in-memory-runtime-store.ts`, `reference/fifo-scheduler.ts`.

**Representative tests.** `tests/conformance/execution/lifecycle.test.ts`,
`scheduler-exclusion.test.ts`, `wait-wake-resume.test.ts`, `serialization.test.ts`,
`terminal-result.test.ts`, `tests/conformance/contracts/runtime-store.test.ts`.

**Major deferrals.** Production durable store/scheduler, process-crash restart, distributed worker
coordination, hosted isolation.

## 2. Events, Effects, PendingOperations, and ControllerResumptions

**Implemented capability.** Closed Event and five-Effect vocabularies; controller proposals;
Harness authorization/coordination; Effect journal; idempotency; externally delivered input only
through the public ingress; runtime result Events; optional exact-payload confirmation;
PendingOperations; ControllerResumptions for slow controller-local provider work; controlled
interleaving; dependency-set waits over Events plus multiple resumptions.

**Non-obvious invariant.** Event ≠ Effect; request ≠ authorization ≠ dispatch ≠ completion;
PendingOperation ≠ ControllerResumption. A model call does not become an Effect merely because it
is slow. A dependency wait keeps Event and resumption members typed and separate.

**Target owner.** [Kernel](../../mental-model/kernel.md), with confirmation and
authority consequences in [Kernel](../../mental-model/kernel.md).

**Representative source.** `interaction/events.ts`, `effects/types.ts`, `effects/pending.ts`,
`effects/journal.ts`, `execution/resumption.ts`, `runtime/effect-processor.ts`,
`runtime/event-router.ts`, `runtime/resumption-processor.ts`.

**Representative tests.** `tests/conformance/effects/effect-gateway.test.ts`,
`pending-operations.test.ts`, `fast-slow-equivalence.test.ts`,
`tests/conformance/execution/controller-resumption.test.ts`, `controlled-interleaving.test.ts`,
`multi-dependency-wait.test.ts`, `tests/conformance/interaction/event-vocabulary.test.ts`.

**Major deferrals.** Durable recovery of in-flight unknown outcomes and production external
dispatch/idempotency guarantees.

## 3. Authority, Active View, and model projection

**Implemented capability.** Capability Catalog; deny-by-default reference Effective Authority;
operation refs and attenuation; active operation resolution; heterogeneous authority-governed
model-action view for capability operations and Structured Memory writes; identity-only narrowing;
immutable persisted projection/bindings; fresh Harness reauthorization before each Effect;
separate controller-local Working Notes controls.

**Non-obvious invariant.** Discovery and exposure do not grant permission:

```text
Model projection ⊆ Active View ⊆ Effective Authority ⊆ Catalog
```

Controller-local model controls do not cross an Execution/runtime boundary and are deliberately
outside this authority-governed action chain; their origin remains explicit when provider callables
are merged.

**Target owner.** [Kernel](../../mental-model/kernel.md).

**Representative source.** `operations/authority.ts`, `operations/active-view.ts`,
`operations/model-action-view.ts`, `operations/projection.ts`,
`operations/local-model-control.ts`, `operations/model-invocation-interface.ts`,
`reference/operation-authority.ts`, `reference/active-operation-view-resolver.ts`.

**Representative tests.** `tests/conformance/agent/effective-authority.test.ts`,
`active-view.test.ts`, `projection.test.ts`, `action-binding.test.ts`,
`harness-reauthorization.test.ts`, `tests/conformance/architecture/agent-boundaries.test.ts`.

**Major deferrals.** Policy-engine backend, progressive heterogeneous discovery, lazy descriptor
hydration, hosted identity/policy service.

## 4. Provider abstraction

**Implemented capability.** Provider-neutral model requirements, resolver, invocation request,
outcome/error normalization, deterministic scripted/deferred providers, Gemini adapter, and Strands
Agent-executor integration outside core.

**Non-obvious invariant.** Controllers depend on ArrokothI ports and portable features, never a
vendor client. Provider-native tools/errors/caching do not define kernel semantics.

**Target owner.** [Runtime](../../mental-model/runtime.md) and
[Deployment](../../mental-model/deployment.md).

**Representative source.** `packages/core/src/ports/model-provider.ts`, `model-resolver.ts`,
`reference/static-model-resolver.ts`, `packages/models/gemini/src/index.ts`,
`packages/agents/strands/src/agent-executor.ts`.

**Representative tests.** `tests/conformance/models/model-provider.test.ts`,
`model-resolution.test.ts`, `model-portability.test.ts`,
`packages/models/gemini/tests/gemini-model-provider.test.ts`,
`packages/agents/strands/tests/strands-agent-executor.test.ts`.

**Major deferrals.** Additional providers, production registry/service discovery, provider-neutral
cache contract only where evidence requires it.

## 5. Agent

**Implemented capability.** Serializable Agent Definition/spec; controller progress; bounded model
invocations; information compilation; immutable callable interface; action correlation and
observation projection; provider resumption/re-entry; model trace; capability and Structured
Memory actions; local Working Notes control; recursive composition through runtime Effects.

**Non-obvious invariant.** Agent is a controller type, not every Execution and not a privileged
authority source. Information compilation is separate from action exposure. Re-entry uses the
persisted invocation snapshot rather than rebuilding views or context.

**Target owner.** [Runtime](../../mental-model/runtime.md), with runtime, authority, and memory
details owned by their respective canonical documents.

**Representative source.** `agent/spec.ts`, `agent/control-state.ts`,
`controllers/agent/controller.ts`, `controllers/agent/information.ts`,
`controllers/agent/model-access.ts`, `ports/agent-executor.ts`, `reference/agent-executor.ts`.

**Representative tests.** `tests/conformance/agent/agent-definition.test.ts`,
`agent-controller.test.ts`, `agent-resumption.test.ts`, `information-compiler.test.ts`,
`model-trace.test.ts`, `observation-projection.test.ts`.

**Major deferrals.** ACI/retrieval strategy optimization, additional reference Agent policies,
behavioral quality tuning, dynamic progressive action discovery.

## 6. Workflow and Stage

**Implemented capability.** Serializable Workflow topology; Function, LLM, Agent, and Workflow
Stages; conditional/labelled transitions; input/output adapters; stage-local progress; effect
barriers; provider resumptions; child calls; terminal results; bounded topology/transition limits.

**Non-obvious invariant.** Workflow ≠ Agent; Stage ≠ Execution. Stage progress and a child
Execution's progress are different artifacts. Effects remain Harness-mediated regardless of Stage
kind.

**Target owner.** [Runtime](../../mental-model/runtime.md), with execution mechanics in
[Kernel](../../mental-model/kernel.md).

**Representative source.** `workflow/spec.ts`, `workflow/control-state.ts`,
`controllers/workflow/controller.ts`, `controllers/workflow/llm-stage.ts`,
`workflow/adapters.ts`, `ports/stage.ts`.

**Representative tests.** `tests/conformance/workflow/workflow-topology.test.ts`,
`stage-semantics.test.ts`, `stage-barrier.test.ts`, `model-resumption.test.ts`, `agent-stage.test.ts`,
`workflow-stage.test.ts`, `adapters.test.ts`.

**Major deferrals.** General multi-Stage branch subgraphs, nested/concurrent forks, branch adapters
or emissions, join reducers/synthesis.

## 7. Recursive child composition

**Implemented capability.** `SpawnExecution` spawn/call modes; child links; parent/child result
correlation; recursive Agent/Workflow graphs; authority attenuation; structural lineage budgets;
child cancellation settlement (without cascading cancellation or configured child-result deadlines);
terminal-dependency abandonment; explicit Working Notes handoff.

**Non-obvious invariant.** A child is a real Execution. Authority and note visibility do not flow
merely from ancestry; the child receives only explicit attenuation/transfer. A Stage remains
same-Execution composition unless it explicitly calls a child.

**Target owner.** [Runtime](../../mental-model/runtime.md) and
[Kernel](../../mental-model/kernel.md).

**Representative source.** `effects/types.ts`, `execution/child-link.ts`,
`execution/structural-budget.ts`, `runtime/effect-processor.ts`,
`execution/working-notes.ts`.

**Representative tests.** `tests/conformance/composition/recursive-composition.test.ts`,
`spawn-vs-call.test.ts`, `authority-attenuation.test.ts`, `structural-budget.test.ts`,
`child-cancellation.test.ts`, `terminal-dependency-abandonment.test.ts`,
`tests/conformance/memory/working-notes-handoff.test.ts`.

**Major deferrals.** General service/protocol projection, durable recovery of child links,
automatic child-note return (intentionally absent).

## 8. Peer and user interaction; mechanical confirmation

**Implemented capability.** `SendMessage` notify/ask/reply semantics; peer request links; user-input
requests with schema validation; exact request correlation; mechanical confirmation policies and
resolution; safe decline/deny/reject settlement across Agent and Workflow controllers.

**Non-obvious invariant.** Communication is not ownership and a message does not grant authority.
Confirmation verifies consent to one exact proposal; it is not authorization and does not widen
authority. User input, peer reply, and child result remain distinct interactions.

**Target owner.** [Runtime](../../mental-model/runtime.md),
[Kernel](../../mental-model/kernel.md), and [Deployment](../../mental-model/deployment.md).

**Representative source.** `execution/peer-request-link.ts`, `execution/user-input-request.ts`,
`execution/confirmation-request.ts`, `confirmation/resolver.ts`, `runtime/effect-processor.ts`.

**Representative tests.** `tests/conformance/interaction/send-message.test.ts`,
`user-input.test.ts`, `mechanical-confirmation.test.ts`, `confirmation-settlement.test.ts`,
`messaging-authority.test.ts`, `tests/conformance/composition/peer-liveness.test.ts`.

**Major deferrals.** Durable external channels, protocol-specific elicitation mapping, production
identity/authentication and notification delivery.

## 9. Structured Memory

**Implemented capability.** Execution-local schema-bound view; deny-by-default read and write
exposure seams; authorized `WriteMemory`; atomic commit with revision/history/provenance;
model-facing read context and write action; exact-payload confirmation; whole-view optimistic
`expectedRevision`; explicit `memory.write_conflict`; explicit promotion provenance from Derived
Semantic Memory.

**Non-obvious invariant.** Memory ≠ context. Read authority, write exposure, and final write
authorization are independent. Whole-view revision is runtime/concurrency data and is not exposed
to a field-limited model reader. A stale versioned write conflicts; it never silently overwrites.

**Target owner.** [Runtime](../../mental-model/runtime.md), with Effect/authorization rules in
[Kernel](../../mental-model/kernel.md).

**Representative source.** `execution/structured-memory.ts`,
`execution/structured-memory-read.ts`, `execution/structured-memory-write-view.ts`,
`ports/structured-memory-read-view.ts`, `runtime/effect-processor.ts`.

**Representative tests.** `tests/conformance/memory/structured-memory-write.test.ts`,
`structured-memory-read.test.ts`, `structured-memory-model-write.test.ts`,
`structured-memory-optimistic-write.test.ts`.

**Major deferrals.** Field-level versions, multi-key transactions, reducers/CRDTs/locks, general
cross-Execution scope ontology, durable backend.

## 10. Working Notes

**Implemented capability.** Bounded controller-owned Agent scratch frame; separate read/write
enablement; `working_notes_set` controller-local model control; snapshot/re-entry; explicit selected
parent→child handoff; immutable inherited handoff plus independent child-owned writable frame.

**Non-obvious invariant.** Working Notes are temporary epistemic state, not Structured Memory,
authority evidence, or ambient shared memory. Semantic retention of the inherited handoff does not
require it to be rendered or transported on every hot-path step.

**Target owner.** [Runtime](../../mental-model/runtime.md).

**Representative source.** `execution/working-notes.ts`, `agent/control-state.ts`,
`operations/local-model-control.ts`, `operations/model-invocation-interface.ts`,
`controllers/agent/controller.ts`.

**Representative tests.** `tests/conformance/memory/working-notes.test.ts`,
`working-notes-handoff.test.ts`, `tests/conformance/architecture/agent-boundaries.test.ts`.

**Major deferrals.** Sequential Stage handoff policy, parallel-branch Working Notes sharing/merge,
retention/redaction policy and evidence-driven hot-path optimization.

## 11. Derived Semantic Memory

**Implemented capability.** Plain provenance-bearing claims and source material; explicit
extraction seam; deterministic reference extractor/provider; deny-before-provider retrieval;
bounded Agent information view; persisted invocation snapshot; explicit promotion through ordinary
`WriteMemory` with provenance.

**Non-obvious invariant.** Derived claims are inferred and may be wrong, stale, or contradictory.
They are not authority evidence and never promote automatically. Reference lexical ranking and the
claim shape are implementation evidence, not universal semantics.

**Target owner.** [Runtime](../../mental-model/runtime.md) and
[Kernel](../../mental-model/kernel.md).

**Representative source.** `execution/derived-semantic-memory.ts`,
`ports/derived-memory-extractor.ts`, `ports/derived-semantic-memory-provider.ts`,
`ports/derived-semantic-memory-read-view.ts`,
`reference/in-memory-derived-semantic-memory.ts`.

**Representative tests.** `tests/conformance/memory/derived-semantic-memory.test.ts`,
`tests/conformance/agent/information-compiler.test.ts`.

**Major deferrals.** Universal claim/entity/time/confidence schema, production vector/graph
provider, automatic extraction/promotion, contradiction resolution.

## 12. Parallel Workflow structured concurrency

**Implemented capability.** System-defined fork topology with two or more one-Stage branches;
branch-local progress/visit/barrier; overlapping Function work; LLM/Agent/Workflow branch
dependencies; branch-qualified Effect and resumption correlation; explicit join in authored order;
dependency-set Event/resumption waits; version-required branch Structured Memory writes with
observable whole-view conflict handling.

**Non-obvious invariant.** Branch ≠ Execution. Controller-state mutation stays serialized while
independent work overlaps. Fork, branch completion, join, and downstream Stage execution are
distinct. An unversioned branch memory write fails before the Harness; a conflict is an observation
for the branch, not an automatic retry or merge.

**Target owner.** [Runtime](../../mental-model/runtime.md) with boundary acceptance in [Kernel](../../mental-model/kernel.md).

**Representative source.** `workflow/control-state.ts`, `workflow/resumption-keys.ts`,
`controllers/workflow/controller.ts`, `runtime/harness.ts`, `runtime/resumption-processor.ts`.

**Representative tests.** `tests/conformance/workflow/parallel-fork-join.test.ts`,
`parallel-branch-effects.test.ts`, `parallel-branch-resumptions.test.ts`,
`parallel-branch-structured-memory.test.ts`,
`tests/conformance/execution/multi-dependency-wait.test.ts`.

**Major deferrals.** Multi-Stage/nested/concurrent forks, branch adapters/emissions, failure-driven
sibling cancellation, join reducers/automatic merge/retry, branch Working Notes semantics.

## 13. Current MCP proof

**Implemented capability.** MCP SDK v2 boundary package; import/list/call of synchronous Tools as
portable/native capability operations; explicit allowlisted export of selected capability
operations as Tools; strict local identity mapping; schema subset translation; any-JSON result
normalization; consequential outcome-certainty protection.

**Non-obvious invariant.** MCP objects do not become kernel semantics. MCP metadata does not grant
authority. Import/export must preserve the accepted input set and honest `success | failure |
unknown` certainty.

**Target owner.** [Deployment](../../mental-model/deployment.md), with retained proof
constraints in [`005`](https://github.com/ArrokothI/arrokothi/blob/9fd2faa71bc4e2b7b4798c53a0360b669c5d7b49/docs/legacy/development/2026-09-baseline/005-interoperability-baseline-and-next-constraints.md).

**Representative source.** `packages/interoperability/mcp/src/import/importer.ts`,
`import/identity.ts`, `import/result.ts`, `schema/from-json-schema.ts`, `export/tools.ts`.

**Representative tests.** `packages/interoperability/mcp/tests/mcp-protocol.test.ts`,
`schema-translation.test.ts`, `tests/conformance/mcp/imported-operation-authority.test.ts`,
`imported-operation-outcome-certainty.test.ts`, `exported-operation.test.ts`.

**Major deferrals.** Resources, Prompts/templates, Tasks/handles, elicitation, notifications,
sessions/auth/hosting, A2A/service projection.

## 14. Reference stores, providers, and retrieval

**Implemented capability.** In-memory Definition/Runtime stores, FIFO scheduler, scripted and
deferred providers/executors, local lexical/resource retrieval, Gemini model provider, and Strands
integration.

**Non-obvious invariant.** Reference implementations demonstrate ports; they do not make their
mechanisms canonical. No durable implementation of the complete Execution-kernel `RuntimeStore`
ships in this repository.

**Target owner.** The port's relevant concept owner in the [reference index](../../mental-model/reference.md).

**Representative source.** `packages/core/src/reference/`, `packages/retrieval/local/src/`,
`packages/models/gemini/src/`, `packages/agents/strands/src/`.

**Representative tests.** `tests/conformance/contracts/`, package-local tests under
`packages/*/tests/`, and `tests/conformance/models/`.

**Major deferrals.** Full durable RuntimeStore/scheduler, provider/service registry, production
policy and isolation backends.

## 15. Conformance, eval, and benchmark surfaces

**Implemented capability.** Offline semantic conformance across packages and
`tests/conformance/`; package contracts; behavioral Agent evals under `tests/evals/`; opt-in live
canaries. Cross-framework benchmark subjects and their evaluation live in the standalone
`ArrokothI/benchmark` repository, not in this repository.

**The K0 public fixture and its real-Kernel candidate.** `tests/conformance/k0/` is the K0.2 public
fixture: 15 schedules, a runner that compares complete observations, an independent operation ledger,
and candidates that only validate the oracle (a refusal control and scripted transcripts).
`tests/conformance/k0-candidate/` (K1.4-candidate) adds `kernelCandidate`, which implements the fixture's
`K0Candidate` port by driving `ExecutionCoordinator` through the `@arrokothi/kernel` package root with a
deterministic fake Driver. Its pinned verdicts are 12 PASS and 3 REFUSED: the refused schedules need a
trusted non-timeout Event source, which K1 does not have. Its
[README](../../tests/conformance/k0-candidate/README.md) gives the locator, the pin contract and the
conventions; [017](017-known-limitations.md) L-38 to L-44 give the limits. A run in this repository is the
candidate's own report. The benchmark separately captured this candidate at `e0064da4`: its accepted E1
reports 12 in-scope PASS and 3 declared exclusions REFUSED. K1.4-gate reproduces that result against the
same pinned bytes; [007](007-work-packets.md#authoritative-status) owns its review and K1 closure.
[017](017-known-limitations.md) L-45 records the external evidence limits.

**Non-obvious invariant.** Semantic conformance ≠ behavioral quality evaluation ≠ performance
measurement ≠ live integration health. A passing category cannot substitute for another.

**Target owner.** No architecture concept is created here; the owning docs define the
invariants being tested. Historical engineering guidance is in [`003`](https://github.com/ArrokothI/arrokothi/blob/9fd2faa71bc4e2b7b4798c53a0360b669c5d7b49/docs/legacy/development/2026-09-baseline/003-agent-effectiveness-guidance.md)
and [`004`](https://github.com/ArrokothI/arrokothi/blob/9fd2faa71bc4e2b7b4798c53a0360b669c5d7b49/docs/legacy/development/2026-09-baseline/004-efficiency-and-developer-ergonomics.md).

**Representative commands.** `npm test`, `npm run test:conformance`, `npm run test:mcp`,
`npm run test:evals`, `npm run typecheck`. `npm run test:operation-contract` runs the operation-contract
package's own tests, which `npm test` does not include
([L-52](017-known-limitations.md)).

**Major deferrals.** Orchestration-overhead reporting, durable/hosted benchmarks, and the
whole-architecture release-readiness campaign in [`001`](001-current-status-and-roadmap.md).


## 16. Application SDK above core

**Implemented capability.** `@arrokothi/sdk` (`"private": true`) runs every Execution through the private
Kernel package. `createApplication` builds one `ExecutionCoordinator`, the host loop
(`packages/sdk/src/host.ts`) and one legacy Execution Driver (`packages/sdk/src/legacy-bridge/`). The
Driver privately owns one shared Harness with the stock Agent/Workflow controllers, reference runtime
services, shared model services, store-backed operation/memory views and implementation registries, as a
managed native job. Definition registration stays idempotent; no authority is inferred from authored
requirements or catalogs. A direct `@arrokothi/core` Harness remains available and is not routed through
the Kernel.

**The bridge API (K1.4, design [01](work/K1.4/design-01.md), [02](work/K1.4/design-02.md), [03](work/K1.4/design-03.md) and [04](work/K1.4/design-04.md)).**
- `start` validates and preflights, creates the Kernel Execution atomically with its initial input
  (`creationKey`, at most 64 characters, exact replay; absolute `executionDeadline`), then creates the
  native root synchronously under the same ID inside a one-shot root-identity scope. A native creation
  error cancels the Execution and throws `ApplicationStartError`.
- Each Kernel exchange forwards its Event batch to the native root and runs one native step. The Driver
  classifies the lineage with one total function of native store records: `complete`, `fail`, `continue`,
  `await` (only when every member is in a human pause), or open (no Outcome yet; slow native work stays
  `RUNNING` with no Kernel wait). An `await` is committed only when a second read of the lineage equals the
  one it was classified from, so it describes one instant of the native store. The native Runtime writes
  through a store facade that wakes a parked exchange after every transaction in its lineage. Whenever the
  decision is `continue`, the Driver queues every READY member itself, with no store read, so a native
  enqueue that failed after its commit strands nothing. A member the store still shows READY at a revision
  where its claim ran no Activation fails the Execution `native_error`. An `await`
  declares input subscriptions `arrokothi.legacy.input` and `arrokothi.legacy.confirmation`, with an
  optional `humanWaitDeadlineMs` deadline anchored per pause.
- Emissions per Outcome: the batch's `arrokothi.bridge.ingress_result`, then the `arrokothi.bridge.pause`
  Emission for an `await`, then native Emissions, at most 256; a longer carry continues on later exchanges.
  Every Event of the batch that carries input has exactly one `ingress_result` entry on every exit:
  forwarded with the native status, `rejected`, `ignored`, `discarded` (never attempted before a terminal
  decision) or `unknown` (a forward that threw; L-29, owner choice 04). If that accounting cannot be
  encoded, nothing is acknowledged and the exchange becomes a protocol-failure hold.
  Values over the core limits fail the Execution as `arrokothi.bridge.value_unrepresentable`.
- `input`, `resolveConfirmation` and `cancel` are Kernel calls. A keyed `input` retry with the destination
  omitted reuses the destination the Kernel recorded for that key. Cancellation, every Driver-originated
  `fail` and every native terminal root stop the Driver's native steps for E and request the end of every
  non-terminal member of the native lineage. A READY or WAITING member ends at once; a RUNNING member answers
  `cancellation_pending`, and only its own step can apply that. After a native exception past READY→RUNNING no
  step is left, so the member may stay RUNNING while the Kernel's `FAILED`, or an earlier Kernel `CANCELLED`,
  stands, with no hold (017 L-36). A rejected cleanup request becomes a protocol-failure hold, reported through
  the Kernel alone, only in the Driver's `terminate`, and the Kernel records it only for E's unresolved
  Activation while E is not terminal. The request a Kernel cancellation starts swallows its rejection; `cancel`
  then requests again, and a rejection there rejects `cancel`. The `controllers(services)` hook
  receives the complete services object, with the lineage scheduler the native Runtime uses. A refused Driver `fail` becomes a protocol-failure hold through a
  separate control-scoped caller.
- The host dispatches READY Executions from a candidate set and fires due Kernel timers at every host entry;
  `runUntilBlocked` derives its reason from Kernel state and the latest pause Emission.
- `Application.harness` is a deprecated read view (`LegacyHarnessView`): readers pass through, mutators
  refuse with `LegacyHarnessMutationRefused`. `runtime.scheduler` and `ownerExecutionId` are refused by name;
  `runtime.maxActivationsPerRun` is ignored with a warning.
- `toCanonicalBytes` and `ValueIssue` are exported, with the L-01 check and `WrapperEnvironmentError`.

**Evidence.** `packages/sdk/src/`, `packages/sdk/tests/` (the bridge corpus `bridge-*.test.ts`, the K14-4
inventory `bridge-inventory.test.ts` and B-WRAPPER `wrapper-environment.test.ts`), the SDK-backed
`examples/execution-kernel-minimal/`, `scripts/check-builder-docs.ts`, the K14-3 rules in
`tests/conformance/architecture/boundary-policy.ts` with `legacy-bridge-boundaries.test.ts`, and the K14-6
mapping `tests/conformance/legacy-mapping.json` with `architecture/legacy-mapping.test.ts`.
The [SDK design/findings note](https://github.com/ArrokothI/arrokothi/blob/9fd2faa71bc4e2b7b4798c53a0360b669c5d7b49/docs/legacy/development/2026-09-baseline/009-sdk-bootstrap-design-and-findings.md) records the pre-K1.4 defaults, limits,
constructor-validation and operation-index bug repairs, and unresolved architectural concerns.

**Boundaries.** The Kernel does not mediate native tools, children, user input or memory: they run inside
the Driver as unmediated Trusted Execution. Native Activations of different Executions may interleave.
Takeover of a legacy exchange is refused, and nothing survives the process. Preflight is advisory for
permissions and dynamic services; runtime remains authoritative. The limits are 017 L-01, L-20 and
L-29 to L-37.

## Current gaps and next work

The [active roadmap](001-current-status-and-roadmap.md) replaces P1–P7/B1–B3. Begin with K0 contract fixtures, then K1 asynchronous acceptance and K2 actions; R1 challenges native fidelity before K3 persistence. [F01–F19](003-evidence-and-findings.md)
record schema enforcement asymmetry, text/literal result limits, live-promise and activation recovery
gaps, scheduler fencing, physical store cost, long-lived state and distribution concerns. They are
not implemented fixes. The benchmark canary predates SDK HEAD and does not establish durability.
