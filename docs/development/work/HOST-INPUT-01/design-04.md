# Design 04 — HOST-INPUT-01 cleanup

[Choice 07](owner-choice-07.md) selects a bounded correction without a design check.
This note answers [brief 04](brief-04.md) before changing the test. The Kernel's entry
copy and [values contract](../../../../mental-model/concepts/values.md#in-process-value-capture)
stay in force. No production behavior, API, refusal order or Driver or port change is needed.

## Expected observations

The member tree used to descend into the outer `{ copied }` record. Treating a byte
root as a leaf skipped the freeze check on that record. The inner result remains
frozen under [review 03's edit](review-03/probe.mjs). At the round 3 test the edit
passes 36/36, while `bytes-c2` fails the earlier tree test. Register the same edit
as HI-FR-01 first. Check the wrapper's freeze as a boolean before returning its kind.
Expect only the member-tree test to fail. Keep the full refusal and plain success
operands, the list kinds and the nested drift controls.

## Bounds and checks

- HI-1 and HI-5 use the existing entry, handoff, brand and late-read guards plus
  the restored freeze assertion. Describe schema parameters against the table and
  enumerable string keys against the plain copy. Keep hidden keys outside the claim.
- HI-2 and HI-3 retain one ordinary state, the six consent and withdrawal shapes,
  both registries of host-input edits and the existing counters. Separate actor lists
  from rule content errors, marker construction from public answers, and envelope
  getter and trap counts from descriptor queries. Type checking requires method
  presence. Keep the actual sample of call controls explicit.
- HI-4 keeps the map, [base replay](review-03/base.mjs), earlier probes and both
  sweeps. Identify windows by file and distinguish what opens one from what runs inside.
- HI-6 uses 002 for current evidence. Correct the reader, power, rule, key and fence
  descriptions against the entries and the examples probe. Map scalar channels,
  absence, attribution and byte ownership to named cases. Supersede prior claim
  wording and control references in report 04, preserving the originals.

No open design question. Review 03's other surviving edits remain reproducible
bounds on the observations. [Choice 05](owner-choice-05.md) limits the state space.
