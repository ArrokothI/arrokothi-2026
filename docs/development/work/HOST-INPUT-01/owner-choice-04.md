# HOST-INPUT-01 owner choice 04 — two registry witnesses after Packet verify run 49151685433

Recorded 2026-12-13 by the implementing session (Claude Code desktop, `claude-opus-5-5`), transcribing the
owner's answers to two questions, given in that session.

## Context

[Packet verify run 49151685433](https://github.com/ArrokothI/arrokothi/actions/runs/49151685433), at payload
`13afae0916555774e7283e8890b621b8a6cc1204`, failed `tool-tests`, `registered-mutants` and
`value-cost-mutants`. Most causes were repository pins this packet moved. Two concern evidence that earlier
packets accepted:

- **`value-cost.c1.dispatch`** (K1.1-correction-03, design check C1). Under mutant `RC-ELEMENT-READ`, an
  ablation of the SDK's ordinary element read in `value-capture.ts`, the case's two converted dispatch tests
  still fail. At base, the failure was the test facade's precondition `assert.fail` in
  `binding-facade.ts`, and the value-cost witness credited it. This packet's plain twins install the tests'
  `Object.keys` or `Object.freeze` replacement just before entry, not from a `payload` getter inside the
  call (design 01 §4). So that `assert.fail` now runs while the intrinsics are replaced, and the witness
  never credits an assertion made then. The run is `subject_exception`, a non-credit `setup_error`. The
  C1 cases for creation, ingress, outcome-hostile, value-diagnostic-work, value-refusal-cost and values
  still kill the same mutant.
- **`realm.kernel-lexical-creation.control` and `.hop`** (BINDING-01 fixture-migration-02). The maintained
  probe `tests/tooling/realm-byte-port.mjs` installed its lexical `JSON` shadow from an own `payload` getter
  inside `createExecution`. The entry copy refuses that getter without calling it, so both cases' first
  creation became `malformed_value`. The implementer ported the probe: the hop fires after the core loads
  and just before the call, over an own data `payload`. Both recorded observations then reproduce
  unchanged.

## The owner's answers, verbatim as selected

```text
1. Dispatch kill: "Drop it from c1.dispatch (Recommended)"
2. Realm probe: "Keep the port (Recommended)"
```

## Decisions

1. **`RC-ELEMENT-READ` leaves `value-cost.c1.dispatch`.** The case keeps its other two mutants, its
   selection and its content key. The six other C1 cases still register and kill the mutant. The case's
   `source` names this record. K1.1-correction-03's historical records and `value-cost-c1-ports.json` are
   not edited.
2. **The realm creation probe keeps its port.** The hop fires before the call. The getter route that the
   old probe used is now HOST-INPUT-01's own accessor refusal, which the packet's refusal rows cover. The
   recorded observations, the cases' content keys and the comparison mutant are unchanged.

Neither decision grants new evidence or credit. The implementation report lists both as consequences of
release 01 decision 2 (owner choice 02 decision 4).
