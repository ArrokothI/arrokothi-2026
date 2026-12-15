# Integration receipt 01 — HOST-INPUT-01 copy host inputs once at entry

On 2026-12-15 (America/New_York) the owner reported “merged. write the receipt.”
I verified [PR #86](https://github.com/ArrokothI/arrokothi/pull/86) from the shared checkout
as the owner-delegated cleanup agent (Antigravity, Gemini 4 Neon, XHigh). **HOST-INPUT-01 is
integrated.** Independent acceptance remains bound to exact H4.

## Verified history

| Object | Git identity |
|---|---|
| Base B, first merge parent (PR #85, [release 01](release-01.md)) | `a710f9c7b8f61ed6b4af31a639f1cdadc0460f78` |
| [Payload C4](implementation-04.md) | `09bab95d2b3e3b005b0f9fab2b17f876113c062e` |
| Accepted H4 | `3297b686f5934d0d52e46e30e2b2072c9f77ae4d` |
| [Independent review 04](review-04.md) | `39e176b489a5eb379567d5fdc6996e0dab686dfa` |
| Acceptance transcription A in [007](../../007-work-packets.md) | `deb26ce1fca90dd4a4d8311c8be537575ada2069` |
| [Cleanup head](cleanup-01.md), second merge parent | `38b15217147c4767f206dcd89c39cb65cafbdfca` |
| Integration commit and observed remote `origin/main` (PR #86, merged 2026-12-15T05:04:33Z) | `38b0eea20f9547c33246e01ac244f791a080ec8c` |
| Shared tree of cleanup head and integration commit | `a7ad80ebe0ef2f5235fe5b65f0f858783b095666` |

Fetched `origin/main` and verified its advertised SHA via `git ls-remote origin`. H4 precedes A,
A precedes the cleanup head, and all are ancestors of the merge commit. `H4..A` contains only
[review 04](review-04.md) and its acceptance transcription in [007](../../007-work-packets.md).
`A..integration` adds only [cleanup 01](cleanup-01.md), its ledger link in
[007](../../007-work-packets.md), and the refresh of [014](../../014-owner-progress-summary.md).
The cleanup-to-integration diff (`38b15217..38b0eea2`) is empty and both commits share tree
`a7ad80ebe0ef2f5235fe5b65f0f858783b095666`. No substantive changes entered at integration.
The [verification evidence](cleanup-01.md#verification-and-evidence) and
[process retro](cleanup-01.md#process-retro) still apply. No new execution or benchmark run is
claimed.

## Result and owner decision

Every public Kernel entry that takes host inputs (19 of 22 entries across `ExecutionCoordinator`
and the Effect-mode facade) now copies its host inputs once at entry into frozen, branded
Kernel-owned values before any state read or decision, accepting plain own data only and refusing
accessors, inherited declared members, Proxy holders, reached Proxy prototypes, and malformed or
ill-typed caller or approver fields without invoking getters or traps and without recording state.
Policy-rule snapshotting also closes the inherited-`accounts` defect from accepted K2.2b, and
static entry rules (`checkEntryCopies`, R1–R5) guard the boundary.

Remaining concerns and limits are unchanged from [cleanup 01](cleanup-01.md#limits-and-owner-action)
and [017](../../017-known-limitations.md) L-09, L-11 and L-58 through L-61: interceptor-backed
objects and exceptional descriptor queries stay outside the no-host-code guarantee (L-60), a
verifiable Kernel-issued caller handle is deferred until callers cross a process boundary (L-59),
Driver callbacks, clock, contract port and adapter still run host code mid-operation under their
existing guards (L-61), Runtime Outcome envelopes and SDK wrapper envelopes retain the envelope
rule (L-09), and the static guards and single-state generated refusal tests keep their declared
bounds (L-11 and [report 04](implementation-04.md)).

The owner confirmed integration only (“merged. write the receipt.”). Owner learning discussion,
a waiver, and owner closure are unrecorded (separate owner closure also remains unrecorded for
K2.1, K2.2a, and K2.2b). K2 remains open; K2.3 remains `PLANNED` and unreleased.
`next_release: none`.
