# Implementation report — HOST-INPUT-01, round 4

## Identity

The owner released this Kernel entry-copy packet in [release 01](release-01.md).
[Brief 01](brief-01.md) HI-1 through HI-6 and [006](../../006-development-process.md),
[008](../../008-implementation-report.md) and [012](../../012-review-methods.md)
are at base B `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78`. The
[K2.2b receipt](../K2.2/integration-02.md) records accepted H
`545575331a61b97aca08a4c3aa6231aa12904550`, A `9147bcd586dba6855beba70403eb473d98ce2d77`
and integration `d4eabf783a09359fa159651814d720ab3c3904f7`.

[Review 03](review-03.md) and [brief 04](brief-04.md) at
`02a6f6a6707b295ce14c90ad11454251f6df1521` requested changes to H3
`fe83d42ecc65f9c3d1e5ba1cc005b61f36397527`.
[Choice 07](owner-choice-07.md) authorized a final correction without redesign or design check.
The local and tracking branches already carried the owner's amendment `ee263ced82161ef288089981402057df1028b4d7`
in place of `48a04dcb7606a94c581e19bfa507fe5e67a06504`. The two have the same parent
and differ only in the review assignment in choice 07. The owner confirmed this starting point and authorized one push and dispatch after verification.

- Implementer on 2026-12-14 in New York, fresh Codex desktop session, GPT-6, High requested.
  Choice 07 names Astra 6.3. This session identifies as GPT-6. No independent effort readout or subagents. No extra clone. One temporary detached worktree
  under [choice 03](owner-choice-03.md) used the installed dependencies.
- Branch `claude/host-input-01` tracks `origin` at [ArrokothI/arrokothi](https://github.com/ArrokothI/arrokothi).
  Payload C4 is `09bab95d2b3e3b005b0f9fab2b17f876113c062e`. Inspect the cumulative diff with
  `git diff a710f9c7 09bab95d2b3e3b005b0f9fab2b17f876113c062e` and this implementation with
  `git diff ee263ced 09bab95d2b3e3b005b0f9fab2b17f876113c062e`. The cumulative diff spans 109 files
  (+17,039/−10,449), of which 16 changed in this implementation (+344/−291).
- WAITING_FOR_REVIEW. H4 is the commit containing this report. The tree was clean at C4. The exact administrative
  allowlist is `docs/development/work/HOST-INPUT-01/implementation-04.md` and the
  HOST-INPUT-01 row of `docs/development/007-work-packets.md`. No raw attachments.
  Push, advertised SHA and CI identity belong to the external handoff.

## Changes and coverage

[Design 04](design-04.md) and the expected failure HI-FR-01 were committed at `f16c7bd1`
before the assertion at `79338cb7`. The kind classifier turned a byte record into a leaf,
so recursion stopped before the record-freeze assertion. The test now checks the outer
wrapper with a boolean comparison before returning the kind. No earlier test or control
was retired. The [map](../../../../packages/kernel/tests/host-input-map.json) and
[verification spec](verification.json) retain prior evidence and identify the new test
obligation and administrative files.

The table supersedes the cited parts of [design 03](design-03.md) and
[report 03](implementation-03.md). The originals remain sealed. Line numbers refer to H3.
Source and test paths are under `packages/kernel`. **Schema** means
`tests/host-input-schema.test.ts`. The current descriptions are in
[002](../../002-implemented-kernel-baseline.md#host-inputs-host-input-01) and
[017](../../017-known-limitations.md). Probe modes below are from
[review 03](review-03/probe.mjs) unless otherwise identified.

| Finding and cited lines | Correction or bound | Distinguishing check or control |
|---|---|---|
| HI-R03-01 · CT-12 · Schema 488–501, src/host-input.ts 289, C2 Schema 429 | Restore the freeze assertion on the outer record. Leave the inner result and production code alone. | HI-FR-01 and `bytes` fail just the member-tree test. `bytes-c2` loads the historical C2 test and fails its record check. Each probe passes 35/36. At H3 `bytes` passed 36/36. |
| HI-R03-01 · Schema 402–409, 498–519, tests/host-input-runs.ts 341–349 | Retain complete refusals and the plain `{ ok: true }` projection for an unexpected success. The tree checks structure and kinds. | HI-SE-06/07, HI-DR-01/02/03 and the shape edits still get assertion credit. `C02-bytes-owned` checks parsed payload content after host overwrite. |
| HI-R03-02 · CT-03/06 · src/envelope.ts 4–6, 237–248, 282–297, src/coordinator.ts 295–296, src/effect-dispatch.ts 302 | Separate Runtime own-field observation and trusted configuration or Driver lookup from actor copies. Inherited powers on a custom prototype fail. | tests/host-members.test.ts 235, `examples` for approval, schema actor cases and HI-SH-03. |
| HI-R03-02 · src/own-array.ts 14–16, 54–56, src/coordinator.ts 270–271, 1434, 1482–1490, tests/dispatch.test.ts 722–737 | Identify the historical getters behind retained fixture names. Plain twins install pollution before entry. Array options can own a bound. | tests/dispatch.test.ts 1623–1648 refuses inheritance and the getter with zero reads. `examples` copies an array's own 1. K11-R6-STATE-02 and K11-R7-STATE-03 exercise preinstalled pollution. |
| HI-R03-02 · src/admission.ts 7–9, 158–164 | The facade snapshots. The consumer validates. Only a lookup that reaches a Proxy prototype fails on that account. | Entry 18, HI-SH-06 and HI-SE-09. [Review 02](review-02/probe.mjs) `rule` gives version 1 with every member owned and 0 without consent, zero traps. |
| HI-R03-03 · CT-05/07 · 002 825–828, 1021–1022, src/effect-mode.ts 136 | A copy refusal precedes the owner fence. A marker inside a copied key reaches the fence. Include `key` in result paths. | `C07-stale-proxy-key` gives `unknown_effect`, `C07-stale-plain-key` gives `stale_dispatcher`. `examples` also gets stale for a Proxy field and reports `key.effectId` for withdrawal. HI-WC-16/22 change the refusal channels. |
| HI-R03-04 · CT-03/04/07 · 002 1062–1064, Schema 8–10, 305, 402, 430–432 | Five content cases per policy list compare `invalid_list` and path at the facade, skipping direct refusal equality. Dense list twins cover actors. | `examples` shows a successful snapshot with present null accounts. `PG-SHAPE.revisions-proxy` covers revisions. HI-SH-05 targets actor holes, HI-SE-09 an all-own rule holder. Neither targets dense policy lists. `dense` survives 110/110 despite changing the example's answer. |
| HI-R03-05 · CT-05 · Schema 429, 448–454 | Identify marker construction in scalarMember and host-marker.ts. Twins check successful copying and no host-input reason prefix. | HI-SH-07 forces scalar rejection. `marker` survives 110/110, including the fallback hold in `C07-diagnostic-proxy`. Only `C02-payload-proxy` and `C02-authority-proxy` are cited for the specific Proxy byte issues. |
| HI-R03-05 · CT-08 · 002 1068–1069, Schema 334–337, 411, src/coordinator.ts 1698–1701 | The failed copy returns before the first observeOwn. Dynamic evidence covers getters and prototype traps. | HI-SE-03/04 call observeOwn on executionId and emissions. `descriptor` finds emissions 40 times while 36/36 pass. |
| HI-R03-06 · CT-12 · src/host-input.ts 881–885, 002 1070–1075, Schema 495–501 | Compare schema parameter names and order to the entry table. Compare enumerable own string keys on records and kinds to the plain copy. | HI-DR-01/02/03 cover omission and both directions of nested drift. HI-SE-06/07 change accounts and revisions kinds. `hidden` adds a non-enumerable fourth member and survives 36/36. |
| HI-R03-06 · CT-09 · 002 1074–1075, Schema 12–14, 99–100 | `Required` checks method presence. The six increments count deliver, isSafeToReplace, requestCancellation, now, check and invoke. The envelope list covers eight keys. | HI-SE-01/02 inject safety and cancellation calls. HI-SE-03/04 cover two envelope getters. No injected deliver, clock, contract or adapter call. Review 03's TS1360 checks distinguished missing members from a missing increment. |
| HI-R03-07 · CT-15 · 002 445–455, report 03 60–65, 87, tests/sweep/preload.ts 50, 87–152 | Limit method-only traces to the host-input cases and schema files. Facade and direct copies open no window themselves. A surrounding call may already have opened one. | Off traces show 474 and 4,739 method windows respectively, marked reads 0. Ingress includes construction, index.isTerminal and envelope.acceptIdentityText. The count sample below has both inside and outside calls. |
| HI-R03-08 · CT-07 · 002 1025–1029, mental-model/concepts/values.md 390 | Point the values definition to the scalar and absence examples. Neither scalar-only entry belongs to SHAPED. | `C03-remove-scope-proxy` returns invalid_text at scope, `C03-inspect-scope-proxy` throws RangeError. tests/ingress.test.ts 962–979 compares null with an unknown destination. |
| HI-R03-08 · CT-02 · 002 348–350, 893–895, 1001–1002, 017 133, src/coordinator.ts 1695–1697, 3122, 3168 | Tie attribution to the actual mutation schedules, powers to the copy and payload ownership to the buffer test. | Driver mutation in TK-HOLD-NS and TK-REQ-MUT, Runtime getter in OUT-ID-SCOPES and OUT-NS-LATE-GETTER, clock in OUT-NS-LATE-CLOCK, after-call changes in ATTR-LATE. MF-1a/b/c/e check late reads in cancellation, consent, attempt and withdrawal. C02-bytes-owned checks the payload. |
| HI-R03-08 · design 03 57, report 03 73, 79, 171–174 | Correct the IDs, positive fixtures and probe count. | HI-WC suffixes are 01–10, 12–14, 16, 18, 21, 22. MF-1d and MF-9a are clean. The six injected review 02 edits exclude `control` and `rule`. |
| HI-R03-08 · CT-18 · report 02 207 | Treat the unavailable base01/run.mjs as historical. Use [base replay](review-03/base.mjs) with B's Kernel blobs. | All 14 inventory IDs replayed. `row` and `path` each fail one of five map checks. |

## Validation and interpretation

Local Darwin arm64, Node v26.10.0 from the requested installation, npm 11.19.1,
Python 3.14.6. I used deterministic execution, structural checks and a bounded
documentation review under 012. I compared the cumulative file set and map against B,
inspected the changed readers and consumers, and followed the named counterexamples.
No new race, native integration, deployment, packaging or external benchmark claim
is made. The prior dispositions are in [report 02](implementation-02.md) and
[review 03](review-03.md). HI-R01-06 keeps [choice 05](owner-choice-05.md)'s inspection limit.

| Check | Local result |
|---|---|
| TypeScript parse and print with comments removed against H3 | Identical for all seven changed production files and dispatch.test.ts. The only executable test change is the tree check. |
| `npm run typecheck` and the spec's `host-input-map` | Exit 0 and 5/5. |
| `host-input-tests` from the spec and `npm run check:builder-docs` | 1,058/1,058, no skips, cancellations or todos. Builder checks passed on 75 Markdown files and 58 imports, with 2,595 links before the ledger update and 2,600 with the H4 row. |
| `npm run test:kernel-sweeps` | Exit 0. Fault inventory 67/67, 104 scenarios, 30,858 runs, zero violations. Poison off, count, throw and reenter each passed 2,836/2,836 across 83 files, no skips, cancellations or todos. Each run had 24,126 outermost windows, 24,179 traced calls and zero zone firings. |
| `scripts/packet_tools.py` with `tests/fixtures/packet-tools/adoption.json`, one temporary worktree removed after both checks | Exit 0 for both. `regenerate --write` at `79338cb7` found `table_current`, 1,272 members, no changes. `corpus` at C4 found `mappings_complete`, 1,549 origins, zero pending adoption or revalidation. This checks mapping only. `full_corpus_complete` remains false. |
| `host-input.wrong-channel` and `host-input.claim-controls` at `79338cb7` | Both controls passed 36 leaves. All 17 and 20 edits reached and killed, exactly the designated tests. This diagnostic used packet_tools target_control, run_targets and target_outcome on Git blobs. The full guarded registry run belongs to CI. |
| [Review 01](review-01/probe.mjs) and [shapes](review-01/shapes.mjs) | Base/head takeover A/B versus A/A. Count mode saw one query per rule key and one length read per sample list. Shapes 397, zero foreign calls. Guard reported R2 and R1 for shadow. Window and inspect-window each failed three different arms of 51. The channel edit returned unknown_destination and passed the 74 cases tests. HI-WC-14 catches the wrong channel in the schema test. |
| [Review 02](review-02/probe.mjs) | Control 36/36. Driver failed entry 8, executionId and emissions entry 7, owner entry 16, accounts and revisions the tree. Each failed just one test. Rule observation as above. |
| [Round 03 controls](round-03/controls.mjs) | Control 26/26. Actor-order failed 6/74 including C07-first-member, rule-order failed both order rows, round1-copier failed 8/26. |
| [Poison sample](review-02/poison.mjs) | Review 02 count command, 3/3. Takeover 54 inside and 54 outside, rule 0 inside and 98 outside, rule TDZ 0 inside and 2 outside. Off trace for cases, schema, reads and ingress 168/168. |
| [Review 03](review-03/probe.mjs) | Each mode run separately from the repository root with Node. See the table above for the counterexamples and the separate base replay. |

The first `npm test` overlapped the poison sweep and adoption checks. Its only
failure was in the unchanged SDK (exit 1, 5,995/5,996, no skips, cancellations or
todos). The relevant output was

```text
test at packages/sdk/tests/bridge-observe.test.ts:554:1
AssertionError [ERR_ASSERTION]: in-flight work keeps the exchange open with no Kernel wait
'READY' !== 'RUNNING'
```

The first `drive(40)` in B-NOTIFY-NOWAKE can return before dispatch if its time budget
expires between the deadline calculation and the check in `bridge-rig.ts` lines 73–78.
This is consistent with contention. The isolated test passed 1/1 at C4 using
`node --test --experimental-strip-types --test-name-pattern="^B-NOTIFY-NOWAKE" packages/sdk/tests/bridge-observe.test.ts`.
No SDK or timeout change. A standalone `npm test` on clean C4 then passed all 5,996 tests in
590 suites, exit 0, zero skips, cancellations or todos.

The source comparison used TypeScript's printer with comments removed and checked
parse diagnostics. The test and registry edits were in place before the local runs.
The sweep started on the working tree, the other checks spanned `79338cb7` and C4.
After the control runs, the only changes up to C4 were documentation and comments.
The map and preservation checks ran again at C4. All 25 local links in the added payload lines resolved. The 56 preserved paths matched
their pins. All 392 prior mutation entries were unchanged. The 201 edit anchors
in the three registries targeting these files still matched once each.

## Assessment and limits

HI-1 and HI-5 rely on reflection over the 13 + 9 entries, R1–R5, the branded handoffs,
the guard fixtures and the restored freeze assertion. HI-2 uses the 17 shaped entries and
the control sample above. HI-3 retains the twelve consent and withdrawal arms for
literals, class instances, getters, inheritance and Proxies. HI-4 keeps the same
plain-data answers, refusal order, public surface and Driver and port contracts.
The base replay and map cover the earlier compatibility changes. HI-6 aligns the
reader comments and 002, redirects L-09 and L-59, and clarifies the
[values owner](../../../../mental-model/concepts/values.md#in-process-value-capture).
The [authority](../../../../mental-model/mechanisms/authority.md) and
[Outcome](../../../../mental-model/mechanisms/execution-cycle.md#outcome-acceptance)
rules remain unchanged. No Layer 1/2, index, SDK, guide, skill or dependency change.
No new third-party reuse, service, legacy retirement or additional production defect.

The strongest remaining risk is an internal change invisible in the compared views.
The generated suite uses one ordinary state and excludes combinations of visibility, powers, stale owners
and multiple faults. The table records the limits of the dense, marker, descriptor
and hidden probes. A passing twin does not establish leaf equality. The six counters
depend on their wiring. L-09, L-11 and L-58 through L-61 still apply, including
exceptional descriptors and callbacks. No new isolation or authentication guarantee.
The local probes are reproducible with the checked-in scripts. The unchanged
[review-11 inspection limit](implementation-02.md#hi-r01-06-the-windows-the-evidence-covers)
still applies.

## Handoff

The owner authorized a push after local verification and one dispatch of
`packet-verify.yml` at C4 with the packet spec. The composed command
`python3 -B scripts/packet_tools.py verify --revision 09bab95d2b3e3b005b0f9fab2b17f876113c062e --spec docs/development/work/HOST-INPUT-01/verification.json`
is assigned to CI. The remaining spec checks, including the full mutation registries,
tooling suite and race search, have no local verdict here. No paid provider,
large-memory profile or external gate was run. The CI artifact will hold the
command summary and raw results. No CI result is claimed.

Ready for choice 07's independent checklist subject to CI. No self-acceptance,
integration or successor release. H4 and the verified remote SHA go in the handoff.
