# Brief 01 — HOST-INPUT-01

Planner: the owner's Claude Code desktop session (`claude-opus-5-5`), 2026-12-13, at the owner's request.
Released by the owner on 2026-12-13 ([release 01](release-01.md)), with the owner's decisions recorded
there. Written under [006 working principle 6](../../006-development-process.md#working-principles): the
caller and request contract is a public shape that every later control path extends, so it is built right
now.

## Goal

Every public Kernel entry copies its host inputs once, at entry, into frozen Kernel-owned values, and
accepts only plain data. No host code then runs while the Kernel reads inputs or decides, so a control
cannot be re-entered through its own caller or request object.

**Why now.** The Kernel reads `AuthenticatedCaller` ([identity.ts](../../../../packages/kernel/src/identity.ts))
and request objects live, and [DEC-8](../K1.2-correction-01/contract.md) lets a trusted host member be an
accessor on the object or its prototype chain. A getter can therefore call another control in the middle of
a decision. The same mechanism produced the K1.2 correction rounds on ambient and host reads,
K1.2-DEC-19, and K2.2b's [K22B-R01-01](../K2.2/review-b-01.md) and
[K22B-R02-01](../K2.2/review-b-02.md), each closed one path at a time. K2.3 and K2.4 add more control paths.
[Owner choice B-03](../K2.2/owner-choice-b-03.md) decision 6 assigns the structural fix to this packet.

## Owner decisions (release 01)

1. **Copy at entry (option B), for every host input**: the caller and every request, key, option or rule
   argument a host passes to a public entry.
2. **Plain data only.** Caller and request objects, and the lists inside them, must have own data
   properties. The Kernel refuses an accessor, an inherited member or a Proxy, runs no getter or trap, and
   records nothing.
3. **A Kernel-issued caller handle (option C) is deferred**, recorded in 017 with its trigger: callers that
   cross a process boundary (the remote-worker row of [deployment](../../../../mental-model/deployment.md)).
   A credential the Kernel can verify is designed with transport authentication then.

## Build right now (blocking)

| ID | Criterion | Closes by |
|---|---|---|
| HI-1 | **Entry copy.** Each public entry of `ExecutionCoordinator` and of the Effect-mode facade that takes a host input copies all of it once, before any state read or decision, into a frozen Kernel-owned value. Private logic accepts only the copied types. | Structural: the copied types are not assignable from the host types (must-fail type fixture), and a reflection test lists every public method of the coordinator and the facade and fails on a method missing from its entry table. |
| HI-2 | **Plain data only.** The entry copy accepts own data properties (and, for lists, non-Proxy arrays of own data elements). It refuses accessors, inherited members and Proxies with a refusal that runs no host code and records nothing. | Deterministic: per entry, one refusal test for each forbidden shape, each with a getter or trap counter asserted zero and an unchanged state snapshot. |
| HI-3 | **The owner's acceptance test.** For a caller passed to `decideConsent` and to `withdrawEffect`: a frozen object literal and an unfrozen literal are accepted; a class instance whose fields are assigned in its constructor is accepted; a class with a `namespace` getter is refused with the getter count 0; a Proxy is refused with the trap count 0; an object whose `namespace` is inherited (`Object.create`) is refused. | Deterministic: one row per shape, the expected observations committed before the runner. |
| HI-4 | **Behavior is unchanged for plain data.** Every existing oracle scenario, receipt, ID, refusal classification and refusal precedence is unchanged for plain-data inputs. A changed observation is allowed only where a test used an accessor, inherited or Proxy input, and each one is listed in an old→new test map. | Deterministic: Packet verify; no oracle expectation, scenario or golden vector edited outside the map. |
| HI-5 | **No host read after the copy.** The static planner check forbids a host-member read outside the entry copy, which closes its gap for required members such as `namespace` (owner choice B-03 decision 6). K2.2b's ablations ABL-B15 and ABL-B16 are either killed or retired with a mapping showing the mutation can no longer be expressed. | Structural: the static check with a must-fail fixture of a late host read; mutation registry for the mapped ablations. |
| HI-6 | **Current records.** 002 replaces DEC-8's host-member rule for callers and requests (Driver objects and `CoordinatorOptions` keep it). 017 records the deferred option C with its trigger, and the remaining limit below. Layer-3 pages that describe the caller shape are updated. | Documentation check by the reviewer against source. |

## Keep as-is or record as limits (non-blocking)

- **Callbacks and ports still run host code mid-operation.** Driver callbacks (`deliver`, `isSafeToReplace`)
  and the policy, contract and adapter ports are foreign calls by design. They stay guarded by plan
  revalidation (K1.2-DEC-19) and are recorded as a limit, not changed.
- **Runtime envelopes** keep the canonical-bytes capture rules; only the caller argument of
  `submitOutcome` is in scope.
- **Out of scope:** `CoordinatorOptions`, Driver objects, K2.3 semantics, any new authority, and renaming or
  reshaping the public API beyond refusing the forbidden shapes.

## Known counterexamples to keep passing

- K2.2b's CS-NS, WD-LATE, CI-PRESENCE, AD-RETIRED and RV-PAIR rows, ported to plain-data callers where they
  used getters; the nested-call schedules become refusal rows under HI-2.
- [review-b-01/controls.mjs](../K2.2/review-b-01/controls.mjs) and
  [review-b-02/controls.mjs](../K2.2/review-b-02/controls.mjs): each schedule either refuses at entry or gives
  its serial answer.
- The poisoned-prototype sweep and `ambient-reads.test.ts` (DEC-8 evidence) for the objects that keep DEC-8.

## Suspect design

1. **DEC-8 for host objects.** It allowed accessors on trusted host objects. This packet narrows it for
   callers and requests. Check which other objects relied on the same rule before narrowing.
2. **The static planner check** treats only some members as callbacks. HI-5 replaces that model with one
   rule: no host read after the copy.

## Questions before code

1. List every public entry, its host inputs and where each is read today (file and line).
2. What refusal does a forbidden shape get, and where does it sit in the existing refusal precedence? A
   refusal must disclose nothing a visibility check would hide.
3. Which tests use accessor, inherited or Proxy inputs, and what does each become?
4. How do the copied types stop private code from reaching a host object, and what fixture proves it fails?
5. Does the SDK or any example pass a non-plain caller? (The SDK's host caller is a frozen literal.)

## Process

- **Lifecycle:** design note, then one bounded design check under the rule of
  [K2.2 release 02](../K2.2/release-02.md) decision 3 (NOT APPROVED only for a mechanism that cannot work,
  a broken owner decision or an unfinishable criterion), then the build. Correction reviews are bounded
  deltas.
- **Verification:** Packet verify in CI from the first C, with a packet spec.
- **Stop and ask the owner** if: an oracle expectation, receipt, ID or refusal order changes for a
  plain-data input; the public API would change beyond refusing forbidden shapes; a Driver or port contract
  would change; or new semantics seem needed.

## Suggested effort

| Role | Suggested model | Effort | Ultracode | Relative usage | Reason |
|---|---|---|---|---|---|
| Design note | Claude Opus 5.5 | High | Off | Low–Moderate | Mostly the entry inventory; escalate to XHigh if takeover, recovery or timers show ordering surprises |
| Design check | GPT-6 | High | n/a | Low | Checks the inventory and the refusal placement |
| Build | Claude Opus 5.5 | High | Off | Moderate | About twenty entries; the copied types do the enforcing |
| Facts pass | Gemini 4 | Medium | n/a | Low | Mechanical; records its own model |
| Review | GPT-6 | Extra High | n/a | Moderate | First review of an authority-path change on every entry |
| Cleanup | GPT-6.3 | Medium | n/a | Low | Small Layer-3 and 002 change |
