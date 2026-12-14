# HOST-INPUT-01 — Review 02 facts

## Collector identity and scope

- **Product:** Antigravity
- **Model:** Gemini 4 Neon
- **Effort setting:** Extra High (XHigh)
- **Date / Host:** 2026-12-14, macOS (Darwin arm64)
- **Repository:** `/Users/rex-shih/Documents/ArrokothI/arrokothi` (no extra clones; nothing read under `~/.claude/projects`)
- **Node:** `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node` (`v26.10.0`)
- **Role:** Fact collection only (no verdict, no severities, no fixes).

### Target coordinates

| Symbol | Value |
|---|---|
| `PACKET` | `HOST-INPUT-01` |
| `REVIEW` | `02` |
| `PREV_C` | `a80e11e07d3104df63967dba79a6bdb71dd8a70f` |
| `NEW_C` | `49617b6ac59df1e27068969a49dbf1feb5d4c309` |
| `NEW_H` | `b0cb06ec0788505a2be07db9223651f1f72c97a4` |
| `BASE` | `eba5ab922788d5d84472d08a8c438ca0a4a7f27d` |
| `RUN` | `49264078392` |
| `BRANCH` | `claude/host-input-01` |
| `SPEC` | `docs/development/work/HOST-INPUT-01/verification.json` |
| `WORKDIR` | `docs/development/work/HOST-INPUT-01` |
| `REPORT` | `implementation-02.md` |
| `FACTS_BRANCH` | `antigravity/host-input-01-review-02-facts` |

### Governing documents read at `NEW_H`

- [owner-choice-05.md](../owner-choice-05.md)
- [review-01.md](../review-01.md)
- [implementation-02.md](../implementation-02.md)
- [verification.json](../verification.json)
- [design-02.md](../design-02.md)

---

## 1. Ancestry and `NEW_C..NEW_H`

Command:

```bash
git merge-base --is-ancestor eba5ab922788d5d84472d08a8c438ca0a4a7f27d 49617b6ac59df1e27068969a49dbf1feb5d4c309 && echo "BASE_IS_ANCESTOR_OF_NEW_C=yes" && git merge-base --is-ancestor 49617b6ac59df1e27068969a49dbf1feb5d4c309 b0cb06ec0788505a2be07db9223651f1f72c97a4 && echo "NEW_C_IS_ANCESTOR_OF_NEW_H=yes" && git diff --name-status 49617b6ac59df1e27068969a49dbf1feb5d4c309..b0cb06ec0788505a2be07db9223651f1f72c97a4
```

Output (exit 0):

```text
BASE_IS_ANCESTOR_OF_NEW_C=yes
NEW_C_IS_ANCESTOR_OF_NEW_H=yes
M	docs/development/007-work-packets.md
M	docs/development/work/HOST-INPUT-01/implementation-02.md
```

- `BASE` is an ancestor of `NEW_C`: **yes** (exit 0).
- `NEW_C` is an ancestor of `NEW_H`: **yes** (exit 0).
- Files changed in `NEW_C..NEW_H`: only `docs/development/007-work-packets.md` and `docs/development/work/HOST-INPUT-01/implementation-02.md`.

Commit log from `PREV_C..NEW_H`:

```bash
git log --oneline a80e11e07d3104df63967dba79a6bdb71dd8a70f..b0cb06ec0788505a2be07db9223651f1f72c97a4
```

```text
b0cb06ec (HEAD -> claude/host-input-01, origin/claude/host-input-01) HOST-INPUT-01: report 02 and the 007 row revised for C2 49617b6a (WAITING_FOR_REVIEW)
49617b6a HOST-INPUT-01: the reads test loads its own Kernel instance; one baseline view per schema test; sweep budget 3600 s
39589c50 HOST-INPUT-01: implementation report 02 and the 007 row for C2 9e939f53 (WAITING_FOR_REVIEW)
9e939f53 HOST-INPUT-01: preserved table regenerated at f879a915; map entries for the round-2 fixtures; repository test minimum
ad1c0ea7 HOST-INPUT-01: records by position and the P term (HI-R01-02, HI-R01-03); verification spec for round 2
f879a915 HOST-INPUT-01: wrong-channel mutant case (HI-R01-04): 17 mutants, one per entry with a refusal channel
fa1f1513 HOST-INPUT-01: schema-generated entry tests (HI-R01-04), read counts (HI-R01-01/02), R2 runners, identity arms and the choice-01 map (HI-R01-05)
8fa50db6 HOST-INPUT-01: one descriptor per rule member and one length per list (HI-R01-01); copier callee by symbol (HI-R01-07)
121c0bbc HOST-INPUT-01: round-2 expected observations (host-input-reads.json; host-input-cases R2 rows) before their runners
6dc89b96 HOST-INPUT-01: design 02 (round 2: brief 02's five questions under owner choice 05)
eba5ab92 HOST-INPUT-01: owner choice 05 (review 01 findings; HI-R01-04 bounded to schema-generated tests; round 2)
0c60b5e0 (origin/codex/host-input-01-review-01, codex/host-input-01-review-01) HOST-INPUT-01 review 01: request changes at 0b37bb91
0b37bb91 HOST-INPUT-01: implementation report 01 and the 007 row for C a80e11e0 (WAITING_FOR_REVIEW)
```

---

## 2. `PREV_C..NEW_C` diff

### File list with stat

Command:

```bash
git diff --stat=120 a80e11e07d3104df63967dba79a6bdb71dd8a70f..49617b6ac59df1e27068969a49dbf1feb5d4c309
```

Output (exit 0):

```text
 docs/development/002-implemented-kernel-baseline.md        |  73 ++++++---
 docs/development/007-work-packets.md                       |   2 +-
 docs/development/017-known-limitations.md                  |   6 +-
 docs/development/work/HOST-INPUT-01/brief-02.md            |  67 ++++++++
 docs/development/work/HOST-INPUT-01/design-02.md           | 241 +++++++++++++++++++++++++++++
 docs/development/work/HOST-INPUT-01/host-input-map.test.ts |  45 ++++++
 docs/development/work/HOST-INPUT-01/implementation-01.md   |  75 +++++++--
 docs/development/work/HOST-INPUT-01/implementation-02.md   | 208 +++++++++++++++++++++++++
 docs/development/work/HOST-INPUT-01/owner-choice-05.md     |  51 ++++++
 docs/development/work/HOST-INPUT-01/review-01.md           | 319 ++++++++++++++++++++++++++++++++++++++
 docs/development/work/HOST-INPUT-01/review-01/probe.mjs    | 184 ++++++++++++++++++++++
 docs/development/work/HOST-INPUT-01/review-01/shapes.mjs   |  72 +++++++++
 docs/development/work/HOST-INPUT-01/verification.json      |  40 ++++-
 mental-model/concepts/values.md                            |   2 +-
 packages/kernel/src/host-input.ts                          | 233 ++++++++++++++++++++++++----
 packages/kernel/src/identity.ts                            |   4 +-
 packages/kernel/tests/activation-identity.test.ts          |  32 +++-
 packages/kernel/tests/host-input-cases.json                |  23 ++-
 packages/kernel/tests/host-input-fixtures.ts               |  33 +++-
 packages/kernel/tests/host-input-guard.test.ts             |   5 +-
 packages/kernel/tests/host-input-map.json                  | 393 +++++++++++++++++++++++++++++++++++++++++++---
 packages/kernel/tests/host-input-reads.json                | 427 ++++++++++++++++++++++++++++++++++++++++++++++++++
 packages/kernel/tests/host-input-reads.test.ts             | 279 +++++++++++++++++++++++++++++++++
 packages/kernel/tests/host-input-runs.ts                   |  34 +++-
 packages/kernel/tests/host-input-schema.test.ts            | 447 +++++++++++++++++++++++++++++++++++++++++++++++++++++
 packages/kernel/tests/host-input-tdz.ts                    |  14 ++
 packages/kernel/tests/zone-analysis.ts                     |  19 ++-
 tests/fixtures/packet-tools/adoption.json                  |  22 ++-
 tests/fixtures/packet-tools/coverage.json                  |  27 +++-
 tests/fixtures/packet-tools/mutations.json                 | 340 ++++++++++++++++++++++++++++++++++++++++
 30 files changed, 3601 insertions(+), 116 deletions(-)
```

Command:

```bash
git diff --name-status a80e11e07d3104df63967dba79a6bdb71dd8a70f..49617b6ac59df1e27068969a49dbf1feb5d4c309
```

Output (exit 0):

```text
M	docs/development/002-implemented-kernel-baseline.md
M	docs/development/007-work-packets.md
M	docs/development/017-known-limitations.md
A	docs/development/work/HOST-INPUT-01/brief-02.md
A	docs/development/work/HOST-INPUT-01/design-02.md
M	docs/development/work/HOST-INPUT-01/host-input-map.test.ts
M	docs/development/work/HOST-INPUT-01/implementation-01.md
A	docs/development/work/HOST-INPUT-01/implementation-02.md
A	docs/development/work/HOST-INPUT-01/owner-choice-05.md
A	docs/development/work/HOST-INPUT-01/review-01.md
A	docs/development/work/HOST-INPUT-01/review-01/probe.mjs
A	docs/development/work/HOST-INPUT-01/review-01/shapes.mjs
M	docs/development/work/HOST-INPUT-01/verification.json
M	mental-model/concepts/values.md
M	packages/kernel/src/host-input.ts
M	packages/kernel/src/identity.ts
M	packages/kernel/tests/activation-identity.test.ts
M	packages/kernel/tests/host-input-cases.json
M	packages/kernel/tests/host-input-fixtures.ts
M	packages/kernel/tests/host-input-guard.test.ts
M	packages/kernel/tests/host-input-map.json
A	packages/kernel/tests/host-input-reads.json
A	packages/kernel/tests/host-input-reads.test.ts
M	packages/kernel/tests/host-input-runs.ts
A	packages/kernel/tests/host-input-schema.test.ts
A	packages/kernel/tests/host-input-tdz.ts
M	packages/kernel/tests/zone-analysis.ts
M	tests/fixtures/packet-tools/adoption.json
M	tests/fixtures/packet-tools/coverage.json
M	tests/fixtures/packet-tools/mutations.json
```

### Protected paths check

Command:

```bash
git diff --name-status a80e11e07d3104df63967dba79a6bdb71dd8a70f..49617b6ac59df1e27068969a49dbf1feb5d4c309 -- tests/conformance/k0 tests/conformance/k0-candidate packages/kernel/package.json package-lock.json
```

Output (exit 0):

```text
(no output — 0 changes)
```

### 64-hex identity strings removed from tests

Command:

```bash
python3 -c '
import re, subprocess
from collections import Counter

diff = subprocess.check_output(["git", "diff", "-U0", "a80e11e07d3104df63967dba79a6bdb71dd8a70f..49617b6ac59df1e27068969a49dbf1feb5d4c309", "--", "packages", "tests", "docs/development/work/HOST-INPUT-01/host-input-map.test.ts"], text=True)
cur = None
rem, add = Counter(), Counter()
for line in diff.splitlines():
    if line.startswith("diff --git "):
        cur = line.split(" b/", 1)[1]
    elif line.startswith("-") and not line.startswith("--- "):
        for m in re.finditer(r"(?<![0-9a-fA-F])[0-9a-fA-F]{64}(?![0-9a-fA-F])", line):
            rem[(cur, m.group(0))] += 1
    elif line.startswith("+") and not line.startswith("+++ "):
        for m in re.finditer(r"(?<![0-9a-fA-F])[0-9a-fA-F]{64}(?![0-9a-fA-F])", line):
            add[(cur, m.group(0))] += 1

print("Removed lines containing 64-hex:")
for (cur, h), c in sorted(rem.items()):
    print(f"  {cur}: {h} (-{c}, +{add[(cur, h)]}, net={add[(cur, h)] - c})")
net_removed = {(cur, h): c - add[(cur, h)] for (cur, h), c in rem.items() if c > add[(cur, h)]}
print(f"Net removed count: {len(net_removed)}")
'
```

Output (exit 0):

```text
Removed lines containing 64-hex:
  tests/fixtures/packet-tools/adoption.json: 59454cf32111daa776c1cfe2b0f689cf70de7495259e95f1fcb160a1fee2a83e (-5, +5, net=0)
Net removed count: 0
```

- Zero 64-hex identity strings were removed from any test file under `packages/*/tests` or `docs/development/work/HOST-INPUT-01/host-input-map.test.ts`.
- The 5 removed lines matching a 64-hex string in `tests/fixtures/packet-tools/adoption.json` are regenerated `"preserved"` rows for `packages/kernel/tests/activation-identity.test.ts`, each paired with an added line carrying the same `"reads": "59454cf32111daa776c1cfe2b0f689cf70de7495259e95f1fcb160a1fee2a83e"` hash (net removed: 0).

### Full `packages/kernel/src` diff (`PREV_C..NEW_C`)

Command:

```bash
git diff a80e11e07d3104df63967dba79a6bdb71dd8a70f..49617b6ac59df1e27068969a49dbf1feb5d4c309 -- packages/kernel/src
```

Output (exit 0, verbatim in full):

```diff
diff --git a/packages/kernel/src/host-input.ts b/packages/kernel/src/host-input.ts
index f96d362c..011eb864 100644
--- a/packages/kernel/src/host-input.ts
+++ b/packages/kernel/src/host-input.ts
@@ -5,9 +5,12 @@
  * Every public entry of `ExecutionCoordinator` and of the Effect-mode facade passes each host parameter,
  * once, to one copier here as its first statement, and returns the copier's refusal as its second. Private
  * code then reads only the frozen, branded copies this module returns. A copy accepts plain data only:
- * own data members, and for caller lists non-Proxy arrays of own data string elements. It refuses an
- * accessor, an inherited declared member, a Proxy and a holder whose prototype is a Proxy, without
- * running a getter or a trap and without recording anything.
+ * own data members, and for caller lists non-Proxy arrays of own data string elements. Refusals are by
+ * position: an accessor, an inherited declared member, a Proxy where a holder or a list is declared, and a
+ * Proxy prototype a lookup reaches (only a member that is not owned walks the chain) are refused, without
+ * running a getter or a trap and without recording anything. A Proxy at a scalar position becomes a marker,
+ * and one at a byte root a byte issue, each answered where that member was answered before. The text and
+ * list type rules are the actors' (owner choice 01). `COPY_SCHEMAS` declares what each copier reads.
  *
  * The reader uses only load-time references: `Object.getOwnPropertyDescriptor`, `Object.getPrototypeOf`,
  * `util.types.isProxy`, `Array.isArray`, `Object.freeze`, the markers of `host-marker.ts` (built with
@@ -17,9 +20,9 @@
  *
  * The limit (017): an interceptor-backed object, such as a `vm` context global over a Proxy sandbox or a
  * native-addon object, is not a Proxy to `util.types.isProxy`, and its descriptor query can run code; an
- * exceptional descriptor query (a module namespace binding in its temporal dead zone) throws out of the
- * entry before any state is read. Both are outside the guarantee. The policy-rule snapshot alone keeps a
- * contained failure, as `readPolicyRule` did before it.
+ * exceptional descriptor query (a module namespace binding in its temporal dead zone) throws out of every
+ * entry but one before any state is read. Both are outside the guarantee. The policy-rule snapshot alone
+ * keeps a contained failure, `unsupported_form` at `""`, as `readPolicyRule` did before it.
  *
  * Kernel capabilities (`SubmissionGrant`, `DispatchOwner`) and the Runtime's Outcome envelope are not host
  * inputs of this packet: the Kernel compares capabilities by identity, and the envelope keeps its own
@@ -243,13 +246,21 @@ const lookup = (state: Reading, holder: object | null, key: string, holderPath:
   state.present = false;
   state.value = undefined;
   if (holder === null) return;
+  walk(state, holder, true, key, holderPath);
+};
+
+/**
+ * The walk of `lookup` from `start`, which is the holder itself when `own` is true and a non-Proxy prototype
+ * of it otherwise. Each object on the way is asked for `key` once.
+ */
+const walk = (state: Reading, start: object, own: boolean, key: string, holderPath: string): void => {
   const path = `${holderPath}.${key}`;
-  let current: object = holder;
-  let own = true;
+  let current: object = start;
+  let isOwn = own;
   while (true) {
     const descriptor = PrimordialGetOwnPropertyDescriptor(current, key);
     if (descriptor !== undefined) {
-      if (!own) fault(state, path, "inherited");
+      if (!isOwn) fault(state, path, "inherited");
       else if (!isDataDescriptor(descriptor)) fault(state, path, "an accessor");
       else {
         state.present = true;
@@ -264,7 +275,7 @@ const lookup = (state: Reading, holder: object | null, key: string, holderPath:
       return;
     }
     current = next;
-    own = false;
+    isOwn = false;
   }
 };
 
@@ -287,6 +298,12 @@ export const parseCopiedBytes = (root: CopiedBytes | undefined): ValueAcceptance
   return copied.ok ? parseOwnedBytes(copied.value, true) : copied;
 };
 
+/**
+ * A non-Proxy array's own `length`, read once from its own descriptor (design 02 §1). No host code can run
+ * between this read and the element reads that follow it, so the loop needs no second look.
+ */
+const lengthOf = (list: readonly unknown[]): number => descriptorValue(PrimordialGetOwnPropertyDescriptor(list, "length") as PropertyDescriptor) as number;
+
 /**
  * A caller or approver list (owner choice 01): not a Proxy, an array, then every own index below its own
  * `length` in order. The prototype is never consulted, so a hole is refused even when a prototype would
@@ -302,8 +319,9 @@ const listOf = (state: Reading, value: unknown, path: string): readonly string[]
     return null;
   }
   const list = value as readonly unknown[];
+  const length = lengthOf(list);
   const out: string[] = [];
-  for (let index = 0; index < list.length; index += 1) {
+  for (let index = 0; index < length; index += 1) {
     const descriptor = PrimordialGetOwnPropertyDescriptor(list, `${index}`);
     if (descriptor === undefined) {
       fault(state, `${path}[${index}]`, "a list with a hole");
@@ -682,9 +700,47 @@ const ruleRefusal = (code: RuleCopyRefusal["code"], path: string): RuleCopyRefus
 const ruleFault = (state: Reading, name: string): RuleCopyRefusal =>
   state.shape === "has a Proxy prototype" ? ruleRefusal("unsupported_form", "") : state.shape === "an accessor" ? ruleRefusal("accessor_member", name) : ruleRefusal("unsupported_form", name);
 
+/**
+ * The rule's own keys and the one descriptor the own-key pass queried for each, in own-key order (design 02
+ * §1). The declared pass reads a member from here, so no own member is asked twice.
+ */
+interface OwnCapture {
+  readonly keys: readonly string[];
+  readonly descriptors: readonly (PropertyDescriptor | undefined)[];
+}
+
+/**
+ * One declared rule member, from the capture when the rule owns it. A member that is not among the own keys
+ * was settled absent on the holder by `Reflect.ownKeys`, so the walk starts at the holder's prototype: `null`
+ * or a load-time root means absent, a Proxy is refused at `rule` before it is asked anything, and any other
+ * prototype is asked once, as `lookup` asks it.
+ */
+const capturedMember = (state: Reading, holder: object, captured: OwnCapture, name: string): void => {
+  state.present = false;
+  state.value = undefined;
+  for (let index = 0; index < captured.keys.length; index += 1) {
+    if (readAt(captured.keys, index) !== name) continue;
+    const descriptor = readAt(captured.descriptors, index);
+    if (descriptor === undefined) break;
+    if (!isDataDescriptor(descriptor)) fault(state, `rule.${name}`, "an accessor");
+    else {
+      state.present = true;
+      state.value = descriptorValue(descriptor);
+    }
+    return;
+  }
+  const next = PrimordialGetPrototypeOf(holder) as object | null;
+  if (next === null || isRoot(next)) return;
+  if (isProxyValue(next)) {
+    fault(state, "rule", "has a Proxy prototype");
+    return;
+  }
+  walk(state, next, false, name, "rule");
+};
+
 /** One scalar rule member, presence kept. */
-const ruleMember = (state: Reading, holder: object, name: string): CopiedRuleMember | null => {
-  lookup(state, holder, name, "rule");
+const ruleMember = (state: Reading, holder: object, captured: OwnCapture, name: string): CopiedRuleMember | null => {
+  capturedMember(state, holder, captured, name);
   if (state.shape !== null) return null;
   return PrimordialObjectFreeze({ present: state.present, value: scalar(state.value) });
 };
@@ -693,8 +749,9 @@ const ruleMember = (state: Reading, holder: object, name: string): CopiedRuleMem
 const ruleListOf = (value: unknown): readonly unknown[] | null => {
   if (!isHolder(value) || isProxyValue(value) || !PrimordialArrayIsArray(value)) return null;
   const list = value as readonly unknown[];
+  const length = lengthOf(list);
   const out: unknown[] = [];
-  for (let index = 0; index < list.length; index += 1) {
+  for (let index = 0; index < length; index += 1) {
     const descriptor = PrimordialGetOwnPropertyDescriptor(list, `${index}`);
     if (descriptor === undefined || !isDataDescriptor(descriptor)) return null;
     appendOwn(out, scalar(descriptorValue(descriptor)));
@@ -703,15 +760,16 @@ const ruleListOf = (value: unknown): readonly unknown[] | null => {
 };
 
 /** One list rule member, presence kept; any shape but a dense own-data array is "not a list". */
-const ruleList = (state: Reading, holder: object, name: string): CopiedRuleList | null => {
-  lookup(state, holder, name, "rule");
+const ruleList = (state: Reading, holder: object, captured: OwnCapture, name: string): CopiedRuleList | null => {
+  capturedMember(state, holder, captured, name);
   if (state.shape !== null) return null;
   return PrimordialObjectFreeze({ present: state.present, value: ruleListOf(state.value) });
 };
 
 /**
- * The facade's one snapshot of a policy rule: today's form check and own-key walk, then each declared
- * member's descriptor once, in declaration order, with presence kept. An inherited declared member is
+ * The facade's one snapshot of a policy rule: today's form check and own-key walk, which keeps the one
+ * descriptor it queries per own key, then each declared member in declaration order, with presence kept: an
+ * own member from that capture, an absent one by walking the prototypes (design 02 §1). An inherited declared member is
  * `unsupported_form` at the member, and a Proxy prototype `unsupported_form` at `""`. Lists are captured as
  * element copies or as "not a list"; `readPolicyRule` then answers every content code at its existing point.
  * A throw while snapshotting is `unsupported_form` at `""`, as the reader's contained failure was.
@@ -721,29 +779,34 @@ export const copyRuleEntry = (rule: unknown): RuleCopyRefusal | { readonly ok: t
     if (rule === null || typeof rule !== "object" || isProxyValue(rule) || PrimordialArrayIsArray(rule)) return ruleRefusal("unsupported_form", "");
     const holder: object = rule;
     const keys = PrimordialReflectOwnKeys(holder);
+    const ownKeys: string[] = [];
+    const ownDescriptors: (PropertyDescriptor | undefined)[] = [];
     for (let index = 0; index < keys.length; index += 1) {
       const key = readAt(keys, index);
       if (typeof key !== "string") return ruleRefusal("unsupported_form", "");
       const descriptor = PrimordialGetOwnPropertyDescriptor(holder, key);
       if (descriptor !== undefined && !isDataDescriptor(descriptor)) return ruleRefusal("accessor_member", key);
       if (!isRuleMember(key)) return ruleRefusal("unknown_member", key);
+      appendOwn(ownKeys, key);
+      appendOwn(ownDescriptors, descriptor);
     }
+    const captured: OwnCapture = PrimordialObjectFreeze({ keys: PrimordialObjectFreeze(ownKeys), descriptors: PrimordialObjectFreeze(ownDescriptors) });
     const state = reading();
-    const ruleId = ruleMember(state, holder, "ruleId");
+    const ruleId = ruleMember(state, holder, captured, "ruleId");
     if (ruleId === null) return ruleFault(state, "ruleId");
-    const contract = ruleMember(state, holder, "contract");
+    const contract = ruleMember(state, holder, captured, "contract");
     if (contract === null) return ruleFault(state, "contract");
-    const scope = ruleMember(state, holder, "scope");
+    const scope = ruleMember(state, holder, captured, "scope");
     if (scope === null) return ruleFault(state, "scope");
-    const kind = ruleMember(state, holder, "kind");
+    const kind = ruleMember(state, holder, captured, "kind");
     if (kind === null) return ruleFault(state, "kind");
-    const operation = ruleMember(state, holder, "operation");
+    const operation = ruleMember(state, holder, captured, "operation");
     if (operation === null) return ruleFault(state, "operation");
-    const accounts = ruleList(state, holder, "accounts");
+    const accounts = ruleList(state, holder, captured, "accounts");
     if (accounts === null) return ruleFault(state, "accounts");
-    const revisions = ruleList(state, holder, "revisions");
+    const revisions = ruleList(state, holder, captured, "revisions");
     if (revisions === null) return ruleFault(state, "revisions");
-    const consent = ruleMember(state, holder, "consent");
+    const consent = ruleMember(state, holder, captured, "consent");
     if (consent === null) return ruleFault(state, "consent");
     const given = PrimordialObjectFreeze({ ruleId, contract, scope, kind, operation, accounts, revisions, consent }) as CopiedPolicyRule;
     return PrimordialObjectFreeze({ ok: true as const, given });
@@ -752,6 +815,124 @@ export const copyRuleEntry = (rule: unknown): RuleCopyRefusal | { readonly ok: t
   }
 };
 
+// -- The copy schema (design 02 §3) -------------------------------------------------------------------------
+
+/** What a copier reads at a member of a caller or approver. */
+export interface ActorMemberSchema {
+  readonly name: string;
+  readonly kind: "text" | "list" | "optional list";
+}
+
+/**
+ * What a copier reads at a member of a request, key, report or options holder: a scalar, a byte root, or a
+ * nested record whose gate is a non-null object (`object`, arrays included) or a non-null non-array object
+ * (`plain object`); a value the gate rejects copies as `null`.
+ */
+export type RecordMemberSchema =
+  | { readonly name: string; readonly kind: "scalar" | "bytes" }
+  | { readonly name: string; readonly kind: "record"; readonly gate: "object" | "plain object"; readonly members: readonly RecordMemberSchema[] };
+
+/** What a policy-rule snapshot reads at a member. */
+export interface RuleMemberSchema {
+  readonly name: string;
+  readonly kind: "scalar" | "list";
+}
+
+/**
+ * One copier parameter, in argument order, under the key its copy is returned at. A holder's gate is
+ * `holder` (an object or a function, whose members are read) or `object` (a non-null object, arrays
+ * included; a function owns no member). A `scalar` parameter is copied as a marker and never refused.
+ */
+export type ParameterSchema =
+  | { readonly name: string; readonly kind: "actor"; readonly members: readonly ActorMemberSchema[] }
+  | { readonly name: string; readonly kind: "target" }
+  | { readonly name: string; readonly kind: "record"; readonly gate: "holder" | "object"; readonly members: readonly RecordMemberSchema[] }
+  | { readonly name: string; readonly kind: "rule"; readonly members: readonly RuleMemberSchema[] }
+  | { readonly name: string; readonly kind: "scalar" };
+
+const freezeList = <T>(items: T[]): readonly T[] => PrimordialObjectFreeze(items);
+/** `head` with `tail` appended, through `appendOwn`. */
+const appended = <T>(head: T[], tail: readonly T[]): T[] => {
+  for (let index = 0; index < tail.length; index += 1) appendOwn(head, readAt(tail, index) as T);
+  return head;
+};
+const actorMember = (name: string, kind: ActorMemberSchema["kind"]): ActorMemberSchema => PrimordialObjectFreeze({ name, kind });
+const field = (name: string, kind: "scalar" | "bytes"): RecordMemberSchema => PrimordialObjectFreeze({ name, kind });
+const nested = (name: string, gate: "object" | "plain object", members: RecordMemberSchema[]): RecordMemberSchema =>
+  PrimordialObjectFreeze({ name, kind: "record" as const, gate, members: freezeList(members) });
+const callerMembers = (): ActorMemberSchema[] => [actorMember("namespace", "text"), actorMember("scopes", "list"), actorMember("controlScopes", "optional list"), actorMember("cancelScopes", "optional list")];
+const CALLER_MEMBERS = freezeList(callerMembers());
+const APPROVER_MEMBERS = freezeList(appended(callerMembers(), [actorMember("approveScopes", "optional list")]));
+const contentMembers = (): RecordMemberSchema[] => [field("kind", "scalar"), field("payload", "bytes"), field("subscriptionClass", "scalar")];
+const actorParameter = (name: "caller" | "approver"): ParameterSchema =>
+  PrimordialObjectFreeze({ name, kind: "actor" as const, members: name === "caller" ? CALLER_MEMBERS : APPROVER_MEMBERS });
+const targetParameter: ParameterSchema = PrimordialObjectFreeze({ name: "executionId", kind: "target" as const });
+const recordParameter = (name: string, gate: "holder" | "object", members: RecordMemberSchema[]): ParameterSchema =>
+  PrimordialObjectFreeze({ name, kind: "record" as const, gate, members: freezeList(members) });
+const ruleMemberSchema = (name: string, kind: RuleMemberSchema["kind"]): RuleMemberSchema => PrimordialObjectFreeze({ name, kind });
+const scalarParameter = (name: string): ParameterSchema => PrimordialObjectFreeze({ name, kind: "scalar" as const });
+const attemptMembers = (): RecordMemberSchema[] => [field("activationId", "scalar"), field("writerEpoch", "scalar")];
+const keyMembers = (): RecordMemberSchema[] => [field("executionId", "scalar"), field("effectId", "scalar")];
+
+/**
+ * Each copier's parameters and what it reads at every position, nested ones included (design 02 §3). The
+ * copiers above are written out by hand; `host-input-schema.test.ts` binds this table to them both ways: the
+ * copy of a full plain input has exactly this member tree, and every declared position is refused at its
+ * path. A member added to a copier fails the first check until it is declared here, and the test then
+ * generates its cases.
+ */
+export const COPY_SCHEMAS: Readonly<Record<string, readonly ParameterSchema[]>> = PrimordialObjectFreeze({
+  copyCallerEntry: freezeList([actorParameter("caller")]),
+  copyTargetEntry: freezeList([actorParameter("caller"), targetParameter]),
+  copyCreateEntry: freezeList([
+    actorParameter("caller"),
+    recordParameter("request", "holder", [
+      field("creationKey", "scalar"),
+      field("scope", "scalar"),
+      field("definitionRevision", "scalar"),
+      field("runtimeContractRevision", "scalar"),
+      field("progressCodec", "scalar"),
+      field("authorityContext", "bytes"),
+      nested("initialInput", "object", contentMembers()),
+      field("executionDeadline", "scalar"),
+    ]),
+  ]),
+  copyInputEntry: freezeList([actorParameter("caller"), recordParameter("request", "holder", appended([field("destination", "scalar"), field("requestKey", "scalar")], contentMembers()))]),
+  copyDispatchEntry: freezeList([actorParameter("caller"), targetParameter, recordParameter("options", "object", [field("bound", "scalar")])]),
+  copyTakeoverEntry: freezeList([actorParameter("caller"), targetParameter, recordParameter("request", "holder", attemptMembers())]),
+  copyFailureEntry: freezeList([actorParameter("caller"), targetParameter, recordParameter("report", "holder", appended(attemptMembers(), [field("diagnostic", "scalar")]))]),
+  copyRecoveryEntry: freezeList([
+    actorParameter("caller"),
+    targetParameter,
+    recordParameter("request", "holder", [
+      field("activationId", "scalar"),
+      nested("available", "plain object", [field("definitionRevisions", "bytes"), field("runtimeContractRevisions", "bytes"), field("progressCodecs", "bytes")]),
+    ]),
+  ]),
+  copyTimerEntry: freezeList([recordParameter("key", "holder", [field("executionId", "scalar"), field("kind", "scalar"), field("generation", "scalar")])]),
+  copyAttemptEntry: freezeList([recordParameter("key", "holder", keyMembers())]),
+  copyWithdrawEntry: freezeList([actorParameter("caller"), recordParameter("key", "holder", keyMembers())]),
+  copyConsentEntry: freezeList([actorParameter("approver"), recordParameter("request", "holder", appended(keyMembers(), [field("contract", "scalar"), field("decision", "scalar")]))]),
+  copyRuleEntry: freezeList([
+    PrimordialObjectFreeze({
+      name: "rule",
+      kind: "rule" as const,
+      members: freezeList([
+        ruleMemberSchema("ruleId", "scalar"),
+        ruleMemberSchema("contract", "scalar"),
+        ruleMemberSchema("scope", "scalar"),
+        ruleMemberSchema("kind", "scalar"),
+        ruleMemberSchema("operation", "scalar"),
+        ruleMemberSchema("accounts", "list"),
+        ruleMemberSchema("revisions", "list"),
+        ruleMemberSchema("consent", "scalar"),
+      ]),
+    }),
+  ]),
+  copyRuleKeyEntry: freezeList([scalarParameter("scope"), scalarParameter("ruleId")]),
+  copyPolicyScopeEntry: freezeList([scalarParameter("scope")]),
+});
+
 // -- Reach ----------------------------------------------------------------------------------------------------
 
 /** Whether a copied caller's `scopes` reach `scope`: the shared full scan (K11-R1-ID-01). */
diff --git a/packages/kernel/src/identity.ts b/packages/kernel/src/identity.ts
index 5ea8a4c6..269e0d9c 100644
--- a/packages/kernel/src/identity.ts
+++ b/packages/kernel/src/identity.ts
@@ -31,7 +31,9 @@
  *
  * HOST-INPUT-01: every entry copies the caller once, before anything else, and accepts plain data only
  * (`host-input.ts`). Each member must be an own data property; an accessor, an inherited member, a Proxy
- * or a Proxy prototype is refused without running it. Under owner choice 01 the types are checked too:
+ * caller or list, or a Proxy prototype reached while looking up a member the caller does not own, is
+ * refused without running it (a caller owning every member is accepted over any prototype, and a dense
+ * list over one). Under owner choice 01 the types are checked too:
  * `namespace` must be a string and `scopes` a list of strings, and each optional list, when present, a
  * list of strings, at every entry whether or not it uses that power. Present means owned: an own
  * `cancelScopes: undefined` is refused, although TypeScript allows that spelling here because the
```

---

## 3. CI run `49264078392`

### `gh run view`

Command (run once):

```bash
gh run view 49264078392
```

Output (exit 0):

```text
✓ claude/host-input-01 Packet verify · 49264078392
Triggered via workflow_dispatch about 5 hours ago

JOBS
✓ verify in 2h31m41s (ID 151565177944)

ANNOTATIONS
! Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/checkout@v4, actions/setup-node@v4, actions/setup-python@v5, actions/upload-artifact@v4. For more information see: https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/
verify: .github#2


ARTIFACTS
packet-verify-49617b6ac59df1e27068969a49dbf1feb5d4c309

For more information about the job, try: gh run view --job=151565177944
View this run on GitHub: https://github.com/ArrokothI/arrokothi/actions/runs/49264078392
```

### Artifact download and SHA-256

Commands:

```bash
gh api repos/ArrokothI/arrokothi/actions/runs/49264078392/artifacts
gh api repos/ArrokothI/arrokothi/actions/artifacts/16753201978/zip > <scratch>/artifact-16753201978.zip
shasum -a 256 <scratch>/artifact-16753201978.zip
unzip -q -o <scratch>/artifact-16753201978.zip -d <scratch>/extracted
shasum -a 256 <scratch>/extracted/verify.json docs/development/work/HOST-INPUT-01/verification.json
```

Decisive output:

| Evidence | SHA-256 |
|---|---|
| Artifact `16753201978` ZIP (`packet-verify-49617b6ac59df1e27068969a49dbf1feb5d4c309`, 3,435,749 bytes; matches GitHub API `digest`) | `53e5ac7681153a1a248a7298b485f3f1e9b0c5c83b42e26ef1cebf63adf1be65` |
| Extracted `verify.json` (29,139,517 bytes) | `533332908a309550dd17dc7e304c053cf195f8becac3c075dc1b9f7ff46b873b` |
| Repo `docs/development/work/HOST-INPUT-01/verification.json` | `69e21fef32216bd5e16c6533fcdb71752599271af9574919ad8c37e53c38e37d` |

`run.txt` inside the artifact:

```text
revision=49617b6ac59df1e27068969a49dbf1feb5d4c309
spec=docs/development/work/HOST-INPUT-01/verification.json
head=49617b6ac59df1e27068969a49dbf1feb5d4c309
node=v26.10.0 npm=11.19.1 python=Python 3.13.18
runner=Linux x86_64 cpus=4
started=2026-12-14T10:22:01Z
finished=2026-12-14T12:53:19Z
exit=0
```

### `verify.json` summary and checks

Command:

```bash
python3 -c '
import json
with open("<scratch>/extracted/verify.json") as f:
    v = json.load(f)
print("revision:", v["revision"])
print("specification:", v["specification"])
print("result:", v["result"])
print("result_reuse:", v["result_reuse"])
print("acceptance:", v["acceptance"])
for c in v["checks"]:
    if "operation" in c:
        r = c["result"]
        print(c["id"], c["passed"], c["operation"], r.get("result"), r.get("counts"))
    else:
        print(c["id"], c["passed"], c.get("status"), c.get("exit"), c.get("counts"))
'
```

Top-level fields from `verify.json`:

- `revision`: `49617b6ac59df1e27068969a49dbf1feb5d4c309` (equals `NEW_C`)
- `specification`: `docs/development/work/HOST-INPUT-01/verification.json` (equals `SPEC`)
- `result`: `checks_passed`
- `result_reuse`: `false`
- `acceptance`: `"not evaluated"`

All 24 checks in `verify.json`:

| Check `id` | `passed` | Kind / `status` / `result` | Counts |
|---|---|---|---|
| `tool-tests` | `true` | `finished`, exit `0` | `tests: 777` |
| `inventory` | `true` | op `inventory`, `provenance_verified` | `artifact: 208, mention: 1333, additional: 8` |
| `adoption` | `true` | op `corpus`, `mappings_complete` | `origins: 1549, counterexamples: 619, families: 26, members: 415, suite_targets: 76, preserved: 23, kills: 0` |
| `dimensions` | `true` | op `coverage`, `coverage_reported` | — |
| `registered-mutants` | `true` | op `mutations`, `selected_cases_passed` | `killed: 373` (321 cases) |
| `refusal-mutants` | `true` | op `mutations`, `selected_cases_passed` | `killed: 358` |
| `value-cost-mutants` | `true` | op `mutations`, `selected_cases_passed` | `killed: 237` |
| `refusal-census` | `true` | `finished`, exit `0` | `{}` |
| `oracle-census` | `true` | `finished`, exit `0` | `{}` |
| `typecheck` | `true` | `finished`, exit `0` | `{}` |
| `repository-tests` | `true` | `finished`, exit `0` | `tests: 5996, fail: 0, cancelled: 0, skipped: 0, todo: 0` |
| `k21-effect-tests` | `true` | `finished`, exit `0` | `tests: 83, fail: 0, cancelled: 0, skipped: 0, todo: 0` |
| `k22a-contract-tests` | `true` | `finished`, exit `0` | `tests: 351, fail: 0, cancelled: 0, skipped: 0, todo: 0` |
| `k22b-admission-tests` | `true` | `finished`, exit `0` | `tests: 861, fail: 0, cancelled: 0, skipped: 0, todo: 0` |
| `host-input-tests` | `true` | `finished`, exit `0` | `tests: 1058, fail: 0, cancelled: 0, skipped: 0, todo: 0` |
| `host-input-map` | `true` | `finished`, exit `0` | `tests: 5, fail: 0, cancelled: 0, skipped: 0, todo: 0` |
| `archive-tests` | `true` | `finished`, exit `0` | `tests: 4, fail: 0, cancelled: 0, skipped: 0, todo: 0` |
| `kernel-sweeps` | `true` | `finished`, exit `0` | `{}` |
| `race-search` | `true` | `finished`, exit `0` | `{}` |
| `value-cost-dimensions` | `true` | `finished`, exit `0` | `{}` |
| `value-cost-continuations` | `true` | `finished`, exit `0` | `{}` |
| `example-tests` | `true` | `finished`, exit `0` | `tests: 18, fail: 0, cancelled: 0, skipped: 0, todo: 0` |
| `builder-docs` | `true` | `finished`, exit `0` | `{}` |
| `area-gate` | `true` | op `gate`, `reported` (`advisory: true`) | `open_origins: 0, prose_pending: 0` |

---

## 4. Probes at `NEW_C` (detached)

Checkout sequence:

```bash
git checkout --detach 49617b6ac59df1e27068969a49dbf1feb5d4c309
# (ran all five probe commands below with ~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node v26.10.0)
git checkout claude/host-input-01
```

### Mode `head`

Command:

```bash
/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-01/probe.mjs head
```

Output (exit 0):

```text
inherited { accepted: false, code: 'unsupported_form', path: 'accounts' } { scope: 'tenant-a', version: 0, rules: [] }
ordinary {
  accepted: true,
  changed: true,
  scope: 'tenant-a',
  ruleId: 'B',
  version: 1
} {}
takeover [ [ 'entered', 'A' ], [ 'cleared_by_takeover', 'A' ] ] [ 1, 2 ] true
createExecution {
  classification: 'malformed_value',
  reason: 'host input caller.namespace is not a string; the Kernel accepts plain data only',
  position: 0,
  executionId: null
}
submitInput {
  classification: 'malformed_value',
  reason: 'host input caller.namespace is not a string; the Kernel accepts plain data only',
  position: 0,
  executionId: null
}
character false
envelope mutation true
exception inspect threw ReferenceError { accepted: false, code: 'unsupported_form', path: '' }
vm false 2
vm inspect true 8
all own true 0
scalar true 0
```

Comparison with `review-01.md` at old `H` (`0b37bb91125172d659d2cea1666ff09bd390acac`):
- Identical across every observation recorded in `review-01.md` (lines 110–112, 156–158, 237–240, 245–246, 256–258): inherited `accounts` refused with `unsupported_form` at `accounts` / version 0 / `rules: []`; ordinary rule accepted at version 1; takeover records `A`/`A` with epochs `[1, 2]` and distinct grants; `namespace: 8` on both `createExecution` and `submitInput` returns `malformed_value` at `caller.namespace`, position 0, null `executionId`; string `scopes` (`"admin"`) refused (`character false`); envelope getter mutation of `who.scopes` still accepts (`envelope mutation true`); TDZ namespace throws `ReferenceError` in `inspect` and returns `{ accepted: false, code: 'unsupported_form', path: '' }` in `addPolicyRule`; `vm` context global reports `isProxy === false`, 2 traps on descriptor query, `inspect` true with 8 traps; `all own` true with 0 traps; `scalar` Proxy diagnostic true with 0 traps.

### Mode `count`

Command:

```bash
/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-01/probe.mjs count
```

Output (exit 0):

```text
inherited { accepted: false, code: 'unsupported_form', path: 'accounts' } { scope: 'tenant-a', version: 0, rules: [] }
ordinary {
  accepted: true,
  changed: true,
  scope: 'tenant-a',
  ruleId: 'B',
  version: 1
} {
  ruleId: 1,
  contract: 1,
  scope: 1,
  kind: 1,
  operation: 1,
  accounts: 1,
  revisions: 1,
  consent: 1
}
length 2 reads 1
length 1 reads 1
withdrawEffect 0 unknown_destination { executionId: 1, effectId: 1 }
decideConsent 0 unknown_destination { executionId: 1, effectId: 1, contract: 1, decision: 1 }
withdrawEffect 32 unknown_destination { executionId: 33, effectId: 33 }
decideConsent 32 unknown_destination { executionId: 33, effectId: 33, contract: 33, decision: 33 }
takeover [ [ 'entered', 'A' ], [ 'cleared_by_takeover', 'A' ] ] [ 1, 2 ] true
createExecution {
  classification: 'malformed_value',
  reason: 'host input caller.namespace is not a string; the Kernel accepts plain data only',
  position: 0,
  executionId: null
}
submitInput {
  classification: 'malformed_value',
  reason: 'host input caller.namespace is not a string; the Kernel accepts plain data only',
  position: 0,
  executionId: null
}
character false
envelope mutation true
```

Comparison with `review-01.md` at old `H`:
- **Changed (`ordinary` rule member queries):** old `H` (`review-01.md` lines 79–80) recorded **2** queries apiece for `ruleId`, `contract`, `scope`, `kind`, `operation`, `accounts`, `revisions`, `consent`. `NEW_C` records **1** apiece for all eight fields.
- **Changed (list `length` reads):** old `H` (`review-01.md` lines 82–84) recorded **3** reads for two accounts (`length 2 reads 3`) and **2** reads for one caller scope (`length 1 reads 2`). `NEW_C` records **1** for both (`length 2 reads 1`, `length 1 reads 1`).
- **Unchanged (depth 0 / depth 32 prototype chains):** old `H` (`review-01.md` lines 96–99) recorded withdrawal 2 → 66 (`{ executionId: 1, effectId: 1 }` → `{ executionId: 33, effectId: 33 }`) and consent 4 → 132 (`{ executionId: 1, effectId: 1, contract: 1, decision: 1 }` → `{ executionId: 33, effectId: 33, contract: 33, decision: 33 }`), both `unknown_destination`. `NEW_C` produces the same counts.

### Mode `channel`

Command:

```bash
/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-01/probe.mjs channel
```

Output (exit 0; middle passing rows trimmed, first and final rows + summary kept):

```text
mutated channel unknown_destination
✔ HI3-consent-frozen (4.661458ms)
...
✔ R2-input-ns-number (0.617834ms)
✔ R2-rule-tdz (0.428958ms)
✔ R2-inspect-tdz (0.821833ms)
✔ the executed set is exactly the manifest's HI3- C01- C02- C03- TK- OUT- ATTR- C07- R2- rows, each once, as committed (1.135916ms)
ℹ tests 74
ℹ suites 0
ℹ pass 74
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 66.425208
```

Comparison with `review-01.md` at old `H`:
- Old `H` (`review-01.md` lines 130–132): `mutated channel unknown_destination`, all **71** manifest tests in `host-input-cases.test.ts` passed.
- `NEW_C`: `mutated channel unknown_destination`, all **74** manifest tests in `host-input-cases.test.ts` pass (the 71 prior tests plus `R2-input-ns-number`, `R2-rule-tdz`, `R2-inspect-tdz`). Note that `probe.mjs channel` imports only `host-input-cases.test.ts`, not `host-input-schema.test.ts`; the same `inspectEffects` wrong-channel edit is registered as `HI-WC-14` in `mutations.json` and killed by `host-input-schema.test.ts` in CI (see section 6b).

### Mode `guard`

Command:

```bash
/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-01/probe.mjs guard
```

Output (exit 0):

```text
MF-1a [ 'R1' ] 0
MF-1b [ 'R1' ] 0
MF-1c [ 'R1' ] 0
MF-1d [] 0
MF-1e [ 'R1' ] 0
MF-2 [ 'R2' ] 0
MF-3 [ 'R3' ] 1
MF-3b [ 'R3b' ] 2
MF-4 [ 'R4' ] 0
MF-5 [ 'R2b', 'R2b', 'R2b' ] 0
MF-6 [ 'R1' ] 0
MF-7 [ 'R4' ] 0
MF-8 [ 'R5' ] 0
MF-9 [ 'R2', 'R1', 'R1', 'R1', 'R1' ] 0
MF-9a [] 0
shadow [ 'R2', 'R1', 'R1', 'R1', 'R1' ] 0
```

Comparison with `review-01.md` at old `H`:
- **Unchanged (`MF-1a`..`MF-8`):** same rules as `review-01.md` lines 263–265 (`MF-1a/b/c/e/6`: `R1`, `MF-1d`: `[]`, `MF-2`: `R2`, `MF-3`: `R3`, `MF-3b`: `R3b`, `MF-4/7`: `R4`, `MF-5`: `R2b`, `MF-8`: `R5`).
- **Added fixtures:** `MF-9` reports `[ 'R2', 'R1', 'R1', 'R1', 'R1' ]` (0 type errors); `MF-9a` reports `[]` (0 type errors).
- **Changed (`shadow`):** old `H` (`review-01.md` lines 194–196) reported `[]` with 0 type errors. `NEW_C` reports `[ 'R2', 'R1', 'R1', 'R1', 'R1' ]` with 0 type errors.

### `shapes.mjs`

Command:

```bash
/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node docs/development/work/HOST-INPUT-01/review-01/shapes.mjs
```

Output (exit 0):

```text
{ total: 397, foreign: 0 }
```

Comparison with `review-01.md` at old `H`:
- Unchanged: `review-01.md` lines 148, 233 recorded 397 matching answers with 0 foreign calls (`{ total: 397, foreign: 0 }`).

---

## 5. Findings `HI-R01-01..07`: tests/rows named in `implementation-02.md` and `SPEC` membership at `NEW_C`

Verification command run at `NEW_C` detached (`49617b6ac59df1e27068969a49dbf1feb5d4c309`):

```bash
python3 -c '
import json, re, glob

with open("docs/development/work/HOST-INPUT-01/verification.json") as f:
    spec = json.load(f)

def spec_checks_for(path):
    checks = []
    for c in spec["checks"]:
        argv = c.get("argv", [])
        if path in argv:
            checks.append(c["id"])
        cat = c.get("catalog")
        if cat:
            for g in cat.get("globs", []):
                if path in glob.glob(g):
                    checks.append(c["id"] + " (glob " + g + ")")
        if c.get("spec") == path:
            checks.append(c["id"] + " (op=" + c["operation"] + ")")
    return checks

def row_ids(path):
    with open(path) as f:
        d = json.load(f)
    rows = d["rows"]
    return list(rows.keys()) if isinstance(rows, dict) else [r["id"] for r in rows]

read_ids = row_ids("packages/kernel/tests/host-input-reads.json")
r01 = [i for i in read_ids if i.startswith("R01-")]
r02 = [i for i in read_ids if i.startswith("R02-")]
print(f"host-input-reads.json: total={len(read_ids)} R01={len(r01)} R02={len(r02)}")
print("  R01:", r01)
print("  R02:", r02)
print("  SPEC checks for host-input-reads.test.ts:", spec_checks_for("packages/kernel/tests/host-input-reads.test.ts"))
# ... (full checks for host-input-cases.json, host-input-schema.test.ts, mutations.json, host-input-map.test.ts, activation-identity.test.ts, host-input-fixtures.ts / host-input-guard.test.ts, review-11-probes.test.ts, recovery-ambient.test.ts, review-01/probe.mjs)
'
```

Decisive output (exit 0):

```text
host-input-reads.json: total=25 R01=8 R02=17
  R01: ['R01-rule-eight-fields', 'R01-rule-absent-over-prototype', 'R01-rule-accessor-before-unknown', 'R01-rule-unknown-before-accessor', 'R01-rule-inherited-before-content', 'R01-caller-lists', 'R01-approver-lists', 'R01-caller-absent-over-prototype']
  R02: ['R02-withdraw-key-depth-0', 'R02-consent-request-depth-0', 'R02-attempt-key-depth-0', 'R02-rule-depth-0', 'R02-inspect-effects-caller-depth-0', 'R02-withdraw-key-depth-1', 'R02-consent-request-depth-1', 'R02-attempt-key-depth-1', 'R02-rule-depth-1', 'R02-inspect-effects-caller-depth-1', 'R02-withdraw-key-depth-32', 'R02-consent-request-depth-32', 'R02-attempt-key-depth-32', 'R02-rule-depth-32', 'R02-inspect-effects-caller-depth-32', 'R02-remove-scope-chain', 'R02-inspect-policy-chain']
  SPEC checks for host-input-reads.test.ts: ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'host-input-tests']

host-input-cases.json:
  C01-caller-proxy-prototype-all-own: exists=True
  C01-dense-proxy-prototype-list: exists=True
  C07-diagnostic-proxy: exists=True
  C02-payload-proxy: exists=True
  C02-authority-proxy: exists=True
  R2-rule-tdz: exists=True
  R2-inspect-tdz: exists=True
  R2-input-ns-number: exists=True
  C07-ns-create-number: exists=True
  C07-scopes-string: exists=True
  C07-first-member: exists=True
  SPEC checks for host-input-cases.test.ts: ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'host-input-tests']

host-input-schema.test.ts:
  SPEC checks: ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'host-input-tests']
  mutations.json host-input.wrong-channel exists: True mutants: 17
  SPEC checks for mutations.json: ['registered-mutants (op=mutations)']

host-input-map.test.ts tests: ['every changed path in the scope is mapped with its status, and the map lists nothing else', 'every changed row ID of a manifest that existed at the base is mapped, and only those', 'the scenario reader sees every fault scenario, so a changed scenario cannot be missed', 'every choice01 entry names maintained evidence, and each named row and test exists', "every entry's kind is made of the grammar's kinds"]
  SPEC checks: ['host-input-map']

activation-identity.test.ts:
  template matches outcome: True
  template matches takeover: True
  template matches recover: True
  template matches protocol: True
  SPEC checks: ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'host-input-tests']

host-input-fixtures.ts IDs: ['MF-1a', 'MF-1b', 'MF-1c', 'MF-1d', 'MF-1e', 'MF-2', 'MF-3', 'MF-3b', 'MF-4', 'MF-5', 'MF-6', 'MF-7', 'MF-8', 'MF-9', 'MF-9a']
  MF-9 exists: True MF-9a exists: True
  SPEC checks for host-input-guard.test.ts: ['repository-tests (glob packages/kernel/tests/*.test.ts)', 'host-input-tests']

HI-R01-06 files:
  SPEC checks for review-11-probes.test.ts: ['repository-tests (glob packages/kernel/tests/*.test.ts)']
  SPEC checks for recovery-ambient.test.ts: ['repository-tests (glob packages/kernel/tests/*.test.ts)']
  SPEC checks for review-01/probe.mjs: []
```

Per-finding summary of tests/rows named in `implementation-02.md`:

| Finding | Tests / rows named in `implementation-02.md` | File / manifest at `NEW_C` | Exists at `NEW_C` | `SPEC` check(s) that run it |
|---|---|---|---|---|
| `HI-R01-01` | `R01-*` (8 rows: `R01-rule-eight-fields`, `R01-rule-absent-over-prototype`, `R01-rule-accessor-before-unknown`, `R01-rule-unknown-before-accessor`, `R01-rule-inherited-before-content`, `R01-caller-lists`, `R01-approver-lists`, `R01-caller-absent-over-prototype`) | `packages/kernel/tests/host-input-reads.json` executed by `packages/kernel/tests/host-input-reads.test.ts` (25 row tests + 1 completeness test = 26 tests) | Yes (all 8 rows + runners) | `host-input-tests`, `repository-tests` |
| `HI-R01-02` | `R02-*` (17 rows: depths 0, 1, 32 for `withdraw-key`, `consent-request`, `attempt-key`, `rule`, `inspect-effects-caller`; plus `R02-remove-scope-chain`, `R02-inspect-policy-chain`) | `packages/kernel/tests/host-input-reads.json` executed by `packages/kernel/tests/host-input-reads.test.ts` | Yes (all 17 rows + runners) | `host-input-tests`, `repository-tests` |
| `HI-R01-03` | `C01-caller-proxy-prototype-all-own`, `C01-dense-proxy-prototype-list`, `C07-diagnostic-proxy`, `C02-payload-proxy`, `C02-authority-proxy`, `R2-rule-tdz`, `R2-inspect-tdz` (using `packages/kernel/tests/host-input-tdz.ts`) | `packages/kernel/tests/host-input-cases.json` + `host-input-runs.ts` executed by `packages/kernel/tests/host-input-cases.test.ts` | Yes (all 7 rows + `host-input-tdz.ts`) | `host-input-tests`, `repository-tests` |
| `HI-R01-03` (cont.) | Schema test's generated twins (17 entry twin tests) | `packages/kernel/tests/host-input-schema.test.ts` | Yes | `host-input-tests`, `repository-tests` |
| `HI-R01-04` | Per shape-bearing entry: 17 position×shape tests, 17 twin tests, 2 schema-binding tests (36 tests total); also `C07-first-member` (and `R01-rule-accessor-before-unknown`, `R01-rule-unknown-before-accessor`) for two-faulty-field precedence | `packages/kernel/tests/host-input-schema.test.ts` (and `host-input-cases.test.ts` / `host-input-reads.test.ts`) | Yes | `host-input-tests`, `repository-tests` |
| `HI-R01-04` (cont.) | Registry case `host-input.wrong-channel` (17 mutants `HI-WC-01`..`HI-WC-22`) | `tests/fixtures/packet-tools/mutations.json` targeting `packages/kernel/tests/host-input-schema.test.ts` | Yes (case + 17 mutants) | `registered-mutants` (`operation: mutations`) |
| `HI-R01-05` | `R2-input-ns-number` (plus `C07-ns-create-number`, `C07-scopes-string` in counterexamples table) | `packages/kernel/tests/host-input-cases.json` executed by `packages/kernel/tests/host-input-cases.test.ts` | Yes (all 3 rows) | `host-input-tests`, `repository-tests` |
| `HI-R01-05` (cont.) | Map guard's two new tests: `"every choice01 entry names maintained evidence, and each named row and test exists"` and `"every entry's kind is made of the grammar's kinds"` (14 `choice01` entries in `packages/kernel/tests/host-input-map.json`) | `docs/development/work/HOST-INPUT-01/host-input-map.test.ts` | Yes (both tests + 14 `choice01` entries) | `host-input-map` |
| `HI-R01-05` (cont.) | `"identity classification follows scope and control power on takeover/recover/protocol"` (generated by `for (const surface of ["outcome", "takeover", "recover", "protocol"])`) | `packages/kernel/tests/activation-identity.test.ts` (lines 270–308) | Yes (all 4 surface arms) | `host-input-tests`, `repository-tests` |
| `HI-R01-06` | Not corrected (owner choice 05 decision 4); report cites unchanged `review-11-probes.test.ts`, `recovery-ambient.test.ts`, and `review-01/probe.mjs` (`window`, `inspect-window`) | `packages/kernel/tests/review-11-probes.test.ts`, `packages/kernel/tests/recovery-ambient.test.ts`, `docs/development/work/HOST-INPUT-01/review-01/probe.mjs` | Yes (all 3 files exist) | `review-11-probes.test.ts` and `recovery-ambient.test.ts`: `repository-tests`; `review-01/probe.mjs`: not in `SPEC` |
| `HI-R01-07` | `MF-9` (local shadow in `inspect`, expected rules `R2` and `R1`) and `MF-9a` (legal import-alias twin, expected no rule) | `packages/kernel/tests/host-input-fixtures.ts` executed by `packages/kernel/tests/host-input-guard.test.ts` | Yes (both fixtures) | `host-input-tests`, `repository-tests` |

---

## 6. EXTRA items

### (a) Drift test for deviation 1 of `implementation-02.md` at `NEW_C`

Test command (exact `host-input-tests` `argv` from `SPEC`, executed with `~/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node` at detached `NEW_C` `49617b6ac59df1e27068969a49dbf1feb5d4c309`):

```bash
/Users/rex-shih/.local/share/arrokothi/node-v26.10.0-darwin-arm64/bin/node --test --experimental-strip-types \
  packages/kernel/tests/host-input-cases.test.ts \
  packages/kernel/tests/host-input-entries.test.ts \
  packages/kernel/tests/host-input-guard.test.ts \
  packages/kernel/tests/host-input-schema.test.ts \
  packages/kernel/tests/host-input-reads.test.ts \
  packages/kernel/tests/host-members.test.ts \
  packages/kernel/tests/ambient-reads.test.ts \
  packages/kernel/tests/canonical-intrinsics.test.ts \
  packages/kernel/tests/control-commits.test.ts \
  packages/kernel/tests/fault-sweep.test.ts \
  packages/kernel/tests/effects-surface.test.ts \
  tests/conformance/architecture/kernel-landing-zone.test.ts \
  packages/kernel/tests/activation-identity.test.ts
```

Baseline at unmodified `NEW_C` (exit 0):

```text
ℹ tests 1058
ℹ suites 30
ℹ pass 1058
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 48062.963083
```

#### Edit (i): delete one nested position from `COPY_SCHEMAS`

Scratch diff (`git diff packages/kernel/src/host-input.ts`) removing `field("progressCodecs", "bytes")` from `COPY_SCHEMAS.copyRecoveryEntry`:

```diff
diff --git a/packages/kernel/src/host-input.ts b/packages/kernel/src/host-input.ts
index 011eb864..0d8d04de 100644
--- a/packages/kernel/src/host-input.ts
+++ b/packages/kernel/src/host-input.ts
@@ -906,7 +906,7 @@ export const COPY_SCHEMAS: Readonly<Record<string, readonly ParameterSchema[]>>
     targetParameter,
     recordParameter("request", "holder", [
       field("activationId", "scalar"),
-      nested("available", "plain object", [field("definitionRevisions", "bytes"), field("runtimeContractRevisions", "bytes"), field("progressCodecs", "bytes")]),
+      nested("available", "plain object", [field("definitionRevisions", "bytes"), field("runtimeContractRevisions", "bytes")]),
     ]),
   ]),
   copyTimerEntry: freezeList([recordParameter("key", "holder", [field("executionId", "scalar"), field("kind", "scalar"), field("generation", "scalar")])]),
```

Result of running `SPEC` `host-input-tests` (exit 1):

```text
ℹ tests 1058
ℹ suites 30
ℹ pass 1056
ℹ fail 2
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 48975.769541

✖ failing tests:

test at packages/kernel/tests/host-input-schema.test.ts:369:3
✖ entry 9 recoverExecution: the plain input and its positional twins are not copy refusals (21.143084ms)
  AssertionError [ERR_ASSERTION]: recoverExecution request.available: every member own, over a Proxy prototype: the copier accepts it
  false !== true

test at packages/kernel/tests/host-input-schema.test.ts:433:1
✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree (0.99925ms)
  AssertionError [ERR_ASSERTION]: copyRecoveryEntry
  + actual - expected
          },
  +       progressCodecs: 'leaf',
          runtimeContractRevisions: {
            copied: 'leaf'
          }
```

Failing tests for Edit (i) (2 of 1,058):
1. `packages/kernel/tests/host-input-schema.test.ts:369:3` — `entry 9 recoverExecution: the plain input and its positional twins are not copy refusals`
2. `packages/kernel/tests/host-input-schema.test.ts:433:1` — `copy schemas: each copier's copy of the full plain input has exactly the schema's member tree`

#### Edit (ii): make one copier copy an extra nested field that `COPY_SCHEMAS` does not list

After reverting Edit (i), scratch diff (`git diff packages/kernel/src/host-input.ts`) making `copyRecoveryEntry` copy an extra nested field `extraNested` on `request.available` (not listed in `COPY_SCHEMAS`), with `readonly extraNested?: unknown;` on `CopiedAvailability` so TypeScript and zone-inventory checks remain type-clean:

```diff
diff --git a/packages/kernel/src/host-input.ts b/packages/kernel/src/host-input.ts
index 011eb864..2f37184e 100644
--- a/packages/kernel/src/host-input.ts
+++ b/packages/kernel/src/host-input.ts
@@ -118,6 +118,7 @@ export interface CopiedAvailability extends Brand {
   readonly definitionRevisions: CopiedBytes | undefined;
   readonly runtimeContractRevisions: CopiedBytes | undefined;
   readonly progressCodecs: CopiedBytes | undefined;
+  readonly extraNested?: unknown;
 }
 
 export interface CopiedRecoveryRequest extends Brand {
@@ -608,7 +609,9 @@ export const copyRecoveryEntry = (
     if (state.shape !== null) return refusalOf(state);
     const progressCodecs = bytesMember(state, availableHolder, "progressCodecs", "request.available");
     if (state.shape !== null) return refusalOf(state);
-    available = PrimordialObjectFreeze({ definitionRevisions, runtimeContractRevisions, progressCodecs }) as CopiedAvailability;
+    const extraNested = scalarMember(state, availableHolder, "extraNested", "request.available");
+    if (state.shape !== null) return refusalOf(state);
+    available = PrimordialObjectFreeze({ definitionRevisions, runtimeContractRevisions, progressCodecs, extraNested }) as CopiedAvailability;
   }
   const given = PrimordialObjectFreeze({ activationId, available }) as CopiedRecoveryRequest;
   return PrimordialObjectFreeze({ ok: true as const, actor, target: targetOf(executionId), given });
```

Result of running `SPEC` `host-input-tests` (exit 1):

```text
ℹ tests 1058
ℹ suites 30
ℹ pass 1056
ℹ fail 2
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 46477.532417

✖ failing tests:

test at packages/kernel/tests/host-input-schema.test.ts:369:3
✖ entry 9 recoverExecution: the plain input and its positional twins are not copy refusals (5.848458ms)
  AssertionError [ERR_ASSERTION]: recoverExecution request.available: every member own, over a Proxy prototype: the copier accepts it
  false !== true

test at packages/kernel/tests/host-input-schema.test.ts:433:1
✖ copy schemas: each copier's copy of the full plain input has exactly the schema's member tree (0.880666ms)
  AssertionError [ERR_ASSERTION]: copyRecoveryEntry
  + actual - expected
          },
  +       extraNested: 'leaf',
          progressCodecs: {
            copied: 'leaf'
          },
          runtimeContractRevisions: {
            copied: 'leaf'
```

Failing tests for Edit (ii) (2 of 1,058):
1. `packages/kernel/tests/host-input-schema.test.ts:369:3` — `entry 9 recoverExecution: the plain input and its positional twins are not copy refusals`
2. `packages/kernel/tests/host-input-schema.test.ts:433:1` — `copy schemas: each copier's copy of the full plain input has exactly the schema's member tree`

(Variant observations recorded before settling on the type-compatible optional field: with a required `readonly extraNested: unknown;` on `CopiedAvailability`, `packages/kernel/tests/host-input-guard.test.ts:80:1` (`HI-5 brand-removal mutant`) also failed alongside those 2 schema tests (3 failures total); without modifying `CopiedAvailability` and using `as unknown as CopiedAvailability`, `packages/kernel/tests/ambient-reads.test.ts:57:3` (`every reported site is inventoried, at its exact count, with a reason`) also failed on the new `assertion/introduce` site alongside those 2 schema tests (3 failures total).)

#### Restore and clean check

After restoring `packages/kernel/src/host-input.ts`:

```bash
git status --short && git diff packages/kernel/src/host-input.ts
```

Output (exit 0):

```text
(no output — working tree clean)
```

After switching back to `claude/host-input-01`:

```bash
git status -sb && git rev-parse HEAD
```

Output (exit 0):

```text
## claude/host-input-01...origin/claude/host-input-01
b0cb06ec0788505a2be07db9223651f1f72c97a4
```

### (b) CI artifact: 17 wrong-channel mutants and `kernel-sweeps` duration vs `SPEC` budget

#### 17 wrong-channel mutants (`host-input.wrong-channel`)

Joined from `<scratch>/extracted/verify.json` (`checks[id=registered-mutants].result.cases[case=host-input.wrong-channel]`) and `tests/fixtures/packet-tools/mutations.json`. Control: `passed`.

| # | Mutant name | File | Mutation ID | `status` | `invalid` | `run` | `killed_by` (matches `expected_targets`: all `True`) |
|---|---|---|---|---|---|---|---|
| 1 | `HI-WC-01 createExecution` | `packages/kernel/src/coordinator.ts` | `mutation-b47d05ed204c265c721960524ad5789c735e1412f84034627da9ae09e7790c24` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 1 createExecution: every schema position refuses each forbidden shape first, in its channel` |
| 2 | `HI-WC-02 submitInput` | `packages/kernel/src/coordinator.ts` | `mutation-ea2417c237192712909223474571af9645c8ad6da207b2980e6b9abdc51f1379` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 2 submitInput: every schema position refuses each forbidden shape first, in its channel` |
| 3 | `HI-WC-03 dispatch` | `packages/kernel/src/coordinator.ts` | `mutation-82bb33bd810d5145e16e8845eea45ff77db4f023259a3c465ecff06c203086a8` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 3 dispatch: every schema position refuses each forbidden shape first, in its channel` |
| 4 | `HI-WC-04 redeliver` | `packages/kernel/src/coordinator.ts` | `mutation-62ad7f6199c06f2b51df9579ca27b283b8995a4a5017e413a9622b385f95bcae` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 4 redeliver: every schema position refuses each forbidden shape first, in its channel` |
| 5 | `HI-WC-05 inspect` | `packages/kernel/src/coordinator.ts` | `mutation-d94272983a29312820230079e157f223dae2658b3d8635a044a1f99f49aaf1d2` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 5 inspect: every schema position refuses each forbidden shape first, in its channel` |
| 6 | `HI-WC-06 visibleExecutions` | `packages/kernel/src/coordinator.ts` | `mutation-fa6c1a4b12b6175f0b690dd852e30953a4ac01a8faed4f999697b02943e2f11e` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 6 visibleExecutions: every schema position refuses each forbidden shape first, in its channel` |
| 7 | `HI-WC-07 submitOutcome` | `packages/kernel/src/coordinator.ts` | `mutation-87aa1e5a8d0aeca442f600d6810004e5d151e7f1ca23f61429b9154e27d31848` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 7 submitOutcome: every schema position refuses each forbidden shape first, in its channel` |
| 8 | `HI-WC-08 requestTakeover` | `packages/kernel/src/coordinator.ts` | `mutation-bd961732d2934d225222e98661bfb4e183e207ae1afe18254de0b0e9a06e127a` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 8 requestTakeover: every schema position refuses each forbidden shape first, in its channel` |
| 9 | `HI-WC-09 recoverExecution` | `packages/kernel/src/coordinator.ts` | `mutation-e24d31641525a18a30a26b40468cffe4cfa2c0122332b6f7b547bd00811440a3` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 9 recoverExecution: every schema position refuses each forbidden shape first, in its channel` |
| 10 | `HI-WC-10 reportProtocolFailure` | `packages/kernel/src/coordinator.ts` | `mutation-552d8085275e54c6ce2b5721b225b06ca3d5d17cfd96e66b1dff51afcc7d15b2` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 10 reportProtocolFailure: every schema position refuses each forbidden shape first, in its channel` |
| 11 | `HI-WC-12 fireTimer` | `packages/kernel/src/coordinator.ts` | `mutation-d648c76b6b21ef482e890fb105537bccd74012eff03914a30f66cccbd1558da9` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 12 fireTimer: every schema position refuses each forbidden shape first, in its channel` |
| 12 | `HI-WC-13 cancelExecution` | `packages/kernel/src/coordinator.ts` | `mutation-5ba189bf1faaf5d6f8d8d98828a6d9192cb59e79c813a437e2d9580475977c8d` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 13 cancelExecution: every schema position refuses each forbidden shape first, in its channel` |
| 13 | `HI-WC-14 inspectEffects` | `packages/kernel/src/effect-mode.ts` | `mutation-c459d82e2168478ca0e5198d4f039087e2400b2d9869138b47f707d1f8fa0639` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 14 inspectEffects: every schema position refuses each forbidden shape first, in its channel` |
| 14 | `HI-WC-16 attemptEffect` | `packages/kernel/src/effect-mode.ts` | `mutation-53734e72fad999d7305c1ef48367a76779d04882561a3c1f34d75872e05e872b` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 16 attemptEffect: every schema position refuses each forbidden shape first, in its channel` |
| 15 | `HI-WC-18 addPolicyRule` | `packages/kernel/src/effect-mode.ts` | `mutation-87a3228ca5ef3c456d557ec67dbf804db6eefac84990f5a556c0fd7ab432663e` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 18 addPolicyRule: every schema position refuses each forbidden shape first, in its channel` |
| 16 | `HI-WC-21 decideConsent` | `packages/kernel/src/effect-mode.ts` | `mutation-f87a1509c7e214fc7356b0ab1c953362eb064e23e21af18b440d896532e505fa` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 21 decideConsent: every schema position refuses each forbidden shape first, in its channel` |
| 17 | `HI-WC-22 withdrawEffect` | `packages/kernel/src/effect-mode.ts` | `mutation-f2773a27a211763bc44366b1a6ca6c711a142dbaded444cb2b7dba7a26e0362e` | `killed` | `false` | `finished` (exit 1) | `packages/kernel/tests/host-input-schema.test.ts > entry 22 withdrawEffect: every schema position refuses each forbidden shape first, in its channel` |

#### `kernel-sweeps` duration and `SPEC` budget

From `<scratch>/extracted/verify.json`, check `kernel-sweeps` (`status: finished`, `exit: 0`, `passed: true`). `verify.json` does not store a separate check-level duration field, and `fault-child.ts --summary` prints no elapsed time. The decisive output lines of `kernel-sweeps.output` are:

```text
EXIT INVENTORY: 67 exits, 67 taken, 0 violations
FAULT SWEEP PASSED: 104 scenarios, 30858 runs, 0 violations; 24 intercepted operations
ENV node=v26.10.0 platform=linux arch=x64
SCOPE 83 Kernel test files; 571 poisoned names on Object.prototype, Function.prototype, Array.prototype, String.prototype; modes off,count,throw,reenter
OUT /home/runner/work/_temp/kernel-poison-sweep-ckkuSS
RUN off: {"exit":0,"tests":2836,"pass":2836,"fail":0,"cancelled":0,"skipped":0,"todo":0,"seconds":106}
RUN count: {"exit":0,"tests":2836,"pass":2836,"fail":0,"cancelled":0,"skipped":0,"todo":0,"seconds":572}
RUN throw: {"exit":0,"tests":2836,"pass":2836,"fail":0,"cancelled":0,"skipped":0,"todo":0,"seconds":577}
RUN reenter: {"exit":0,"tests":2836,"pass":2836,"fail":0,"cancelled":0,"skipped":0,"todo":0,"seconds":590}
MODE off: {"windows":24063,"calls":24116,"liveProbes":0,"callerFirings":0,"handlerFirings":0,"reentries":0,"zoneFirings":0,"skippedSlots":0}
MODE count: {"windows":24063,"calls":24116,"liveProbes":24063,"callerFirings":785,"handlerFirings":9,"reentries":0,"zoneFirings":0,"skippedSlots":72189}
MODE throw: {"windows":24063,"calls":24116,"liveProbes":24063,"callerFirings":785,"handlerFirings":9,"reentries":0,"zoneFirings":0,"skippedSlots":72189}
MODE reenter: {"windows":24063,"calls":24116,"liveProbes":24063,"callerFirings":785,"handlerFirings":9,"reentries":0,"zoneFirings":0,"skippedSlots":72189}
BOUNDARY 24063 outermost windows; 24116 traced calls per run
POISON SWEEP PASSED
```

- **Poison-sweep durations recorded in artifact:** `off`: `106 s`, `count`: `572 s`, `throw`: `577 s`, `reenter`: `590 s` (sum of the four poison-sweep modes: **1,845 s**; fault-sweep wall-clock duration is not printed in the artifact).
- **Budget in `SPEC` (`docs/development/work/HOST-INPUT-01/verification.json`, lines 653–661):** `timeout_seconds: 3600`.

### (c) Byte-identity of `review-11-probes.test.ts` and `fault-sweep.test.ts` (`PREV_C` vs `NEW_C`)

Commands:

```bash
git diff --name-status a80e11e07d3104df63967dba79a6bdb71dd8a70f..49617b6ac59df1e27068969a49dbf1feb5d4c309 -- packages/kernel/tests/review-11-probes.test.ts packages/kernel/tests/fault-sweep.test.ts
git rev-parse a80e11e07d3104df63967dba79a6bdb71dd8a70f:packages/kernel/tests/review-11-probes.test.ts 49617b6ac59df1e27068969a49dbf1feb5d4c309:packages/kernel/tests/review-11-probes.test.ts a80e11e07d3104df63967dba79a6bdb71dd8a70f:packages/kernel/tests/fault-sweep.test.ts 49617b6ac59df1e27068969a49dbf1feb5d4c309:packages/kernel/tests/fault-sweep.test.ts
python3 -c '
import hashlib, subprocess
for path in ["packages/kernel/tests/review-11-probes.test.ts", "packages/kernel/tests/fault-sweep.test.ts"]:
    b1 = subprocess.check_output(["git", "show", f"a80e11e07d3104df63967dba79a6bdb71dd8a70f:{path}"])
    b2 = subprocess.check_output(["git", "show", f"49617b6ac59df1e27068969a49dbf1feb5d4c309:{path}"])
    print(f"{path}: identical={b1 == b2} len={len(b1)} sha256={hashlib.sha256(b1).hexdigest()}")
'
```

Output (exit 0):

```text
(git diff: no output)

4f5104eaa2ef7f91d619cc59e3d2d69adb6d0cf5
4f5104eaa2ef7f91d619cc59e3d2d69adb6d0cf5
3c6049a41191e45d9a73a5507e34d29ad5b25e75
3c6049a41191e45d9a73a5507e34d29ad5b25e75

packages/kernel/tests/review-11-probes.test.ts: identical=True len=5249 sha256=030516d7886beb1f7effa78b4edb5a74f5c971c0ebbf13eb4b685a01b60ea17d
packages/kernel/tests/fault-sweep.test.ts: identical=True len=5240 sha256=8cee0ac3bf83b208c7c0af2367491deee17ff6bcf512ed2e234f82049054277c
```

Both files are byte-identical between `PREV_C` and `NEW_C`.
