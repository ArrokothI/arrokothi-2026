# Integration receipt 02 — K2.2b authority and admission

On 2026-12-13 (America/New_York) the owner reported “merged. write the receipt”.
I verified [PR #83](https://github.com/ArrokothI/arrokothi/pull/83) from the shared checkout
as the delegated Codex GPT-6 cleanup agent. **K2.2b is integrated.** Independent acceptance
remains bound to H3.

## Verified history

| Object | Git identity |
|---|---|
| Base B, first merge parent | `b251dfeac82863c7dba640b1aa0d8fa955755630` |
| [Payload C3](implementation-b-03.md) | `c430333028732c2a11ff0f1ee076de0a8686e21a` |
| Accepted H3 | `545575331a61b97aca08a4c3aa6231aa12904550` |
| [Independent review B-03](review-b-03.md) | `4ec8d49738db9540bf3d824d6e7f896900651d94` |
| Acceptance transcription A | `9147bcd586dba6855beba70403eb473d98ce2d77` |
| [Cleanup head](cleanup-02.md), second merge parent | `9f630d851bc7db9c9df2909ed2059740ec8677c7` |
| Integration commit and observed remote main | `d4eabf783a09359fa159651814d720ab3c3904f7` |
| Shared tree of cleanup and integration | `ef187935f19548191fb1c564a9827ef286d53ad2` |

Fetched main and checked its advertised SHA. H3 precedes A and both are ancestors of the
merge. H3..A contains only the review and its transcription in 007. A..integration adds the
[B-03 facts](review-b-03/facts.md) from `8a279c1c`, cleanup record, ledger link and owner
summary. The cleanup-to-merge diff is empty. No substantive changes entered at integration.
The [verification evidence and process retro](cleanup-02.md#verification-and-evidence)
still apply. No new execution or benchmark run is claimed.

## Result and owner decision

The internal Kernel now checks local policy, exact consent when required and current dispatch
ownership before recording an attempt and receipt together. Earlier withdrawal prevents the
send. Later withdrawal returns `may_have_acted` with the original receipt, even after cancellation.
The receipt establishes authorization only. Public mediated Effects remain refused and
settlement remains open.

The remaining concern is reentry while reading host inputs. [Owner choice B-03](owner-choice-b-03.md#decisions)
plans a separate packet before K2.3 to copy every caller and request once at entry and cover
each public entry. It remains unreleased. The owner confirmed integration only. Discussion,
a waiver and owner closure are unrecorded. K2 remains open. `next_release: none`.
