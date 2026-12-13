"""Compare only B and corrected C's maintained fixture deltas. Run from the repo root."""
from collections import Counter
import json
import subprocess

B = "b251dfeac82863c7dba640b1aa0d8fa955755630"
C = "f807d5577f1ffdfdff7c614aaff4b6e002aaf089"
src = "packages/kernel/src/"
tests = "packages/kernel/tests/"


def pair(name):
    path = "tests/fixtures/packet-tools/" + name + ".json"
    return [json.loads(subprocess.check_output(["git", "show", rev + ":" + path])) for rev in (B, C)]


def delta(before, after):
    return {key for key in before.keys() | after.keys()
            if key not in before or key not in after or before[key] != after[key]}


old, new = pair("adoption")
assert delta(old, new) == {"preserved", "holds"}
counts = Counter()
for x, y in zip(old["preserved"], new["preserved"], strict=True):
    fields = delta(x, y)
    if not fields:
        counts["unchanged"] += 1
    elif fields == {"production_changed"}:
        a, b = (set(v["production_changed"]) for v in (x, y))
        if a - b:
            assert a - b == {src + "test-admission.ts"}
            assert b - a == {src + "admission.ts", src + "effect-mode.ts"}
            counts["both"] += 1
        else:
            assert b - a == {src + "admission.ts"}
            counts["admission"] += 1
    else:
        assert fields in ({"reads"}, {"reads", "reasons"})
        counts[y["file"]] += 1
        if "reasons" in fields:
            assert y["file"] == tests + "fault-oracle.test.ts"
            assert any("K22B_" in text for text in y["reasons"])
            counts["also reasons"] += 1
assert counts == {"unchanged": 143, "admission": 708, "both": 3, "also reasons": 36,
                  "tests/conformance/architecture/kernel-landing-zone.test.ts": 378,
                  tests + "fault-oracle.test.ts": 38, tests + "fault-sweep.test.ts": 2}
print(counts)
a, b = (v["holds"] for v in (old, new))
assert delta(a, b) == {"register"}
assert delta(a["register"], b["register"]) == {"entries"}
a, b = (v["register"]["entries"] for v in (a, b))
assert b[:-4] == a
for row, n in zip(b[-4:], (626, 638, 644, 651)):
    assert row["key"] == tests + f"fault-oracle.test.ts:{n}:3"
    assert row["matched"] == ["V-ENV"] and row["classification"] == "unread"

a, b = pair("value-cost-source-files")
assert sorted(b) == sorted([p for p in a if p != src + "test-admission.ts"]
                           + [src + "effect-mode.ts", src + "admission.ts"])
for group, expected in [("k13-controls", 2), ("state-owner-controls", 6)]:
    a, b = pair(group)
    changed = 0
    for family in a["families"].values():
        if tests + "control-commits.test.ts" in family["files"]:
            family["test_count"] += 9
            changed += 1
    assert a == b and changed == expected
a, b = pair("oracle-controls")
assert delta(a, b) == {"test_count"} and a["test_count"] == 398 and b["test_count"] == 390
a, b = pair("mutations")
assert delta(a, b) == {"cases"}
changes = [(x, y) for x, y in zip(a["cases"], b["cases"], strict=True) if x != y]
[(x, y)] = changes
assert delta(x, y) == {"mutants"}
[m], [n] = x["mutants"], y["mutants"]
assert n["name"] == "oracle.disable-attemptAnswer" and delta(m, n) == {"before", "id"}
source = subprocess.check_output(["git", "show", C + ":" + n["path"]], text=True)
assert source.count(n["before"]) == 1
print("Four unread holds appended. Source list, family counts and single re-anchor match.")
