/**
 * K2.2b (design B-01 §4, DB01-CHK-03): the ablation rows ABL-B1 to ABL-B16. Each changes one
 * mechanism in a copy of the Kernel and runs its target rows there (`admission-ablation-child.ts`).
 * The committed `red=` list requires a mismatch on every named row. The same harness first checks the
 * unchanged tree.
 *
 * HOST-INPUT-01 (design 01 §3, §8.4) retires ABL-B15 and ABL-B16 as equivalent mutants. Their edit still
 * applies, and their rows must stay green under it: the entry copy refuses the namespace accessor before
 * attribution runs, so moving the read changes nothing. Each names the must-fail fixture that now catches
 * the late host read it modelled (`host-input-fixtures.ts`), and the row records `retired=equivalent;
 * green=<rows>; caught-by=<fixture>`.
 *
 * Where a commit arm re-asserts the removed check (B2, B6, B7), the ablated call throws the arm's stale-plan
 * error instead of recording; the row is red either way. B2's replacement is one contiguous span, from
 * `#attemptEffect`'s request through `#recordAttempt`'s ledger read: it captures the ledger before the
 * check and decides with it at the commit.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { MANIFEST } from "./admission-runs.ts";
import { FIXTURES } from "./host-input-fixtures.ts";
import { familyCases } from "./admission-family.ts";
import { repositoryConfigPath } from "./zone-analysis.ts";

const TESTS = dirname(fileURLToPath(import.meta.url));
const REPOSITORY = resolve(TESTS, "../../..");

/** `text` with its one occurrence of `site` replaced. */
function once(text: string, site: string, replacement: string): string {
  assert.equal(text.split(site).length, 2, `the ablation site occurs exactly once: ${site.slice(0, 80)}`);
  return text.replace(site, () => replacement);
}

interface Ablation {
  readonly id: string;
  /** The file under `packages/kernel/src`. */
  readonly file: string;
  /** Every listed manifest row must turn red independently. */
  readonly rows: readonly string[];
  readonly edit: (text: string) => string;
  /** HOST-INPUT-01: a retired equivalent mutant names the must-fail fixture that now catches its defect. */
  readonly caughtBy?: string;
}

/** The committed observation an ablation must produce. */
const expected = (ablation: Ablation): string =>
  ablation.caughtBy === undefined ? `red=${ablation.rows.join(",")}` : `retired=equivalent; green=${ablation.rows.join(",")}; caught-by=${ablation.caughtBy}`;

const OWNER_RECHECK = [
  "    const basis = (this.#state.find(executionId) as ExecutionReader).version;",
  "    if (!this.#currentOwner(owner)) return STALE_DISPATCHER;",
  "    const recheck = this.#attemptBlocked(executionId, effectId);",
  "    if (recheck !== null) return recheck;",
  "    const record = this.#state.find(executionId) as ExecutionReader;",
].join("\n");

const REQUEST = "    const request = operationRequestOf(intent);\n";
const LEDGER = "    const ledger = this.#state.policy(record.scope);";
const DENY_LINE = '  if (denies.length > 0) return PrimordialObjectFreeze({ permitted: false as const, policy: "deny" as const, rules: sortedIds(denies) });';
const LAST_MATCHING = [
  "  const lastOf = (kind: string): number => {",
  "    let at = -1;",
  "    for (let index = 0; index < rules.length; index += 1) {",
  "      const held = rules[index] as PolicyRule;",
  "      if (held.kind === kind && held.operation === request.operation && matchesAccount(held, request.account)) at = index;",
  "    }",
  "    return at;",
  "  };",
  '  if (denies.length > 0 && lastOf("deny") > lastOf("allow")) return PrimordialObjectFreeze({ permitted: false as const, policy: "deny" as const, rules: sortedIds(denies) });',
].join("\n");
const ALLOW_LINE = '    if (rule.kind === "allow" && matchesAccount(rule, request.account)) appendOwn(allows, rule.ruleId);';

// Review B-02 controls.mjs moves both statements together, leaving the decisions above them.
function lateAttribution(text: string, actor: "caller" | "approver", record: string): string {
  const reads = `    const namespace = ${actor}.namespace;\n    const basis = record.version;\n`;
  return once(once(text, reads, ""), record, reads + record);
}

const ABLATIONS: readonly Ablation[] = [
  { id: "ABL-B1", file: "coordinator.ts", rows: ["DE-CLAIM-C"], edit: (text) => once(text, OWNER_RECHECK, OWNER_RECHECK.replace("    if (!this.#currentOwner(owner)) return STALE_DISPATCHER;\n", "")) },
  {
    id: "ABL-B2",
    file: "coordinator.ts",
    rows: ["RV-REVOKE-C"],
    edit: (text) => {
      const start = text.indexOf(REQUEST);
      const end = text.indexOf(LEDGER) + LEDGER.length;
      assert.ok(start > 0 && end > start, "the request precedes the ledger read");
      const span = text.slice(start, end);
      const early = `${REQUEST}    (mode.guard as any).early = this.#state.policy((this.#state.find(executionId) as ExecutionReader).scope);\n`;
      return once(text, span, span.replace(REQUEST, early).replace(LEDGER, "    const ledger = (mode.guard as any).early;"));
    },
  },
  { id: "ABL-B3", file: "admission.ts", rows: ["PG-PERM.q2"], edit: (text) => once(text, DENY_LINE, LAST_MATCHING) },
  {
    id: "ABL-B4",
    file: "admission.ts",
    rows: ["PG-PERM.q1"],
    edit: (text) => once(text, "allows: sortedIds(allows), attenuations: sortedIds(attenuations)", "allows: PrimordialObjectFreeze(allows), attenuations: PrimordialObjectFreeze(attenuations)"),
  },
  { id: "ABL-B5", file: "state.ts", rows: ["CS-CONTRACT"], edit: (text) => once(text, "if (row.effectId === effectId && row.contract === contract) return row;", "if (row.effectId === effectId) return row;") },
  {
    id: "ABL-B6",
    file: "coordinator.ts",
    rows: ["CS-DUP-CONTRARY"],
    edit: (text) => once(text, "    if (repeated !== null) return ok(PrimordialObjectFreeze({ accepted: true as const, repeated: true, consent: repeated }));\n", ""),
  },
  {
    id: "ABL-B7",
    file: "coordinator.ts",
    rows: ["RV-WITHDRAW-A"],
    edit: (text) =>
      once(
        text,
        [
          "    const admitted = record.admission(intent.effectId);",
          "    if (admitted !== null) {",
          '      return ok(PrimordialObjectFreeze({ withdrawn: false as const, reason: "may_have_acted" as const, attemptId: admitted.attemptId, receipt: admitted.receipt }));',
          "    }",
          "",
        ].join("\n"),
        "",
      ),
  },
  {
    id: "ABL-B8",
    file: "state.ts",
    rows: ["PG-SCOPE"],
    edit: (text) =>
      once(
        text,
        "    const ledger = mapGet(this.#policies, scope);\n    return ledger === undefined ? EMPTY_LEDGER : ledger;",
        [
          "    const ledger = mapGet(this.#policies, scope);",
          "    let version = 0;",
          "    for (const held of this.#policies.values()) if (held.version > version) version = held.version;",
          "    return { version, rules: ledger === undefined ? EMPTY_LEDGER.rules : ledger.rules };",
        ].join("\n"),
      ),
  },
  { id: "ABL-B9", file: "admission.ts", rows: ["PG-ATT-INCOMP.a"], edit: (text) => once(text, "  (rule.accounts !== null && (request.account === null || !listed(rule.accounts, request.account))) ||\n", "") },
  {
    id: "ABL-B10",
    file: "admission.ts",
    rows: ["PG-ALLOW-DISJOINT.a"],
    edit: (text) => once(text, ALLOW_LINE, `    if (rule.kind === "allow" && !matchesAccount(rule, request.account)) appendOwn(denies, rule.ruleId);\n${ALLOW_LINE}`),
  },
  { id: "ABL-B11", file: "admission.ts", rows: ["PG-CONSENT-COMBINED.a2"], edit: (text) => once(text, '      if (rule.consent === "required") consentRequired = true;\n', "") },
  // Review B-01 observations.mjs: the pair itself must detect all three mutations.
  {
    id: "ABL-B12", file: "coordinator.ts", rows: ["RV-PAIR.APPROVE.APPROVE"],
    edit: (text) => once(text,
      'reason: "already_attempted" as const, attemptId: admitted.attemptId, receipt: admitted.receipt',
      'reason: "already_attempted" as const, attemptId: admitted.attemptId, receipt: PrimordialObjectFreeze({ ...admitted.receipt })'),
  },
  {
    id: "ABL-B13", file: "state.ts", rows: ["RV-PAIR.APPROVE.APPROVE"],
    edit: (text) => once(text, "record.version = plan.basis + 1;\n    appendOwn(record.actionAttempts, row);", "appendOwn(record.actionAttempts, row);"),
  },
  {
    id: "ABL-B14", file: "state.ts", rows: ["RV-PAIR.APPROVE.APPROVE"],
    edit: (text) => once(text, "record.version = plan.basis + 1;\n    row.handoff = handoff;", "row.handoff = handoff;"),
  },
  {
    id: "ABL-B15", // late-withdraw
    file: "coordinator.ts",
    rows: ["CS-NS-withdraw-withdraw", "CS-NS-withdraw-attempt", "CS-NS-withdraw-cancel"],
    caughtBy: "MF-1e",
    edit: (text) => lateAttribution(text, "caller", "    const withdrawal: WithdrawalRecord = PrimordialObjectFreeze({"),
  },
  {
    id: "ABL-B16", // late-consent
    file: "coordinator.ts",
    rows: ["CS-NS-approve-attempt", "CS-NS-approve-cancel"],
    caughtBy: "MF-1b",
    edit: (text) => lateAttribution(text, "approver", "    const consent: ConsentRecord = PrimordialObjectFreeze({"),
  },
];

/** Runs `rows` in the tree at `directory`. */
function child(directory: string, rows: readonly string[]): Record<string, string> {
  const run = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", join(directory, "packages/kernel/tests/admission-ablation-child.ts"), ...rows], {
    cwd: directory,
    encoding: "utf8",
    timeout: 300_000,
    maxBuffer: 64 * 1024 * 1024,
  });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout) as Record<string, string>;
}

/** Every ablation's observation, computed once: the control first, then one copy edited in turn. */
let observed: Readonly<Record<string, string>> | null = null;

function ablationObservations(): Readonly<Record<string, string>> {
  if (observed !== null) return observed;
  const rows = [...new Set(ABLATIONS.flatMap((ablation) => ablation.rows))];
  const control = child(REPOSITORY, rows);
  for (const row of rows) assert.equal(control[row], MANIFEST.rows[row]?.observation, `${row} holds in the unchanged tree`);
  const root = mkdtempSync(join(tmpdir(), "k22b-ablation-"));
  const out: Record<string, string> = {};
  try {
    cpSync(resolve(REPOSITORY, "packages/kernel"), join(root, "packages/kernel"), { recursive: true });
    for (const shared of ["packages/sdk", "packages/operation-contract", "node_modules"]) symlinkSync(resolve(REPOSITORY, shared), join(root, shared));
    cpSync(repositoryConfigPath(), join(root, "tsconfig.json"));
    for (const ablation of ABLATIONS) {
      const path = join(root, "packages/kernel/src", ablation.file);
      const original = readFileSync(path, "utf8");
      writeFileSync(path, ablation.edit(original));
      try {
        const ablated = child(root, ablation.rows);
        const red = ablation.rows.filter((row) => {
          assert.ok(Object.hasOwn(ablated, row), `missing observation for ${row}`);
          return ablated[row] !== MANIFEST.rows[row]?.observation;
        });
        if (ablation.caughtBy === undefined) out[ablation.id] = `red=${red.join(",")}`;
        else {
          const green = ablation.rows.filter((row) => !red.includes(row));
          out[ablation.id] = red.length === 0 ? `retired=equivalent; green=${green.join(",")}; caught-by=${ablation.caughtBy}` : `not equivalent: red=${red.join(",")}`;
        }
      } finally {
        writeFileSync(path, original);
      }
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  observed = out;
  return out;
}

const RUNS: Record<string, () => string> = {};
for (const ablation of ABLATIONS) RUNS[ablation.id] = () => ablationObservations()[ablation.id] ?? "not run";

test("each ablation names a manifest row of another runner", () => {
  for (const ablation of ABLATIONS) {
    const { id, rows } = ablation;
    assert.ok(rows.length > 0);
    for (const row of rows) assert.ok(MANIFEST.rows[row] !== undefined && !row.startsWith("ABL"), id);
    assert.equal(MANIFEST.rows[id]?.observation, expected(ablation), id);
  }
});

test("HOST-INPUT-01: each retired ablation is caught by an R1 must-fail fixture on the same actor", () => {
  const retired = ABLATIONS.filter((ablation) => ablation.caughtBy !== undefined);
  assert.deepEqual(retired.map((ablation) => ablation.id), ["ABL-B15", "ABL-B16"]);
  for (const ablation of retired) {
    const fixture = FIXTURES.find((candidate) => candidate.id === ablation.caughtBy);
    assert.ok(fixture !== undefined, `${ablation.id}: ${ablation.caughtBy} is a must-fail fixture`);
    assert.equal(fixture.rule, "R1", ablation.id);
    // The fixture reads the same host actor late, in the facade entry that ablation's method serves.
    const actor = ablation.id === "ABL-B15" ? "caller" : "approver";
    const entry = ablation.id === "ABL-B15" ? "withdrawEffect" : "decideConsent";
    const edited = fixture.edit(readFileSync(fixture.file, "utf8"));
    const at = edited.indexOf(`      const late = ${actor}.namespace;\n`);
    assert.ok(at > 0, `${ablation.id}: ${fixture.id} reads ${actor}.namespace late`);
    const members = [...edited.slice(0, at).matchAll(/^ {4}(\w+): \(/gm)].map((match) => match[1]);
    assert.equal(members.at(-1), entry, `${ablation.id}: ${fixture.id} is in the facade's ${entry}`);
  }
});

for (const { name, run } of familyCases(RUNS, ["ABL-"])) test(name, run);
