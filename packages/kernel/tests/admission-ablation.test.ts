/**
 * K2.2b (design B-01 §4, DB01-CHK-03): the ablation rows ABL-B1 to ABL-B14. Each removes one admission
 * mechanism from a copy of the Kernel by one text replacement, runs its target manifest row there
 * (`admission-ablation-child.ts`), and observes `red=<row>` when the row's observation then differs from
 * the committed one. The same rows run green in the unchanged tree first, in the same harness.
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
  /** The manifest row that must turn red. */
  readonly row: string;
  readonly edit: (text: string) => string;
}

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

const ABLATIONS: readonly Ablation[] = [
  { id: "ABL-B1", file: "coordinator.ts", row: "DE-CLAIM-C", edit: (text) => once(text, OWNER_RECHECK, OWNER_RECHECK.replace("    if (!this.#currentOwner(owner)) return STALE_DISPATCHER;\n", "")) },
  {
    id: "ABL-B2",
    file: "coordinator.ts",
    row: "RV-REVOKE-C",
    edit: (text) => {
      const start = text.indexOf(REQUEST);
      const end = text.indexOf(LEDGER) + LEDGER.length;
      assert.ok(start > 0 && end > start, "the request precedes the ledger read");
      const span = text.slice(start, end);
      const early = `${REQUEST}    (mode.guard as any).early = this.#state.policy((this.#state.find(executionId) as ExecutionReader).scope);\n`;
      return once(text, span, span.replace(REQUEST, early).replace(LEDGER, "    const ledger = (mode.guard as any).early;"));
    },
  },
  { id: "ABL-B3", file: "admission.ts", row: "PG-PERM.q2", edit: (text) => once(text, DENY_LINE, LAST_MATCHING) },
  {
    id: "ABL-B4",
    file: "admission.ts",
    row: "PG-PERM.q1",
    edit: (text) => once(text, "allows: sortedIds(allows), attenuations: sortedIds(attenuations)", "allows: PrimordialObjectFreeze(allows), attenuations: PrimordialObjectFreeze(attenuations)"),
  },
  { id: "ABL-B5", file: "state.ts", row: "CS-CONTRACT", edit: (text) => once(text, "if (row.effectId === effectId && row.contract === contract) return row;", "if (row.effectId === effectId) return row;") },
  {
    id: "ABL-B6",
    file: "coordinator.ts",
    row: "CS-DUP-CONTRARY",
    edit: (text) => once(text, "    if (repeated !== null) return ok(PrimordialObjectFreeze({ accepted: true as const, repeated: true, consent: repeated }));\n", ""),
  },
  {
    id: "ABL-B7",
    file: "coordinator.ts",
    row: "RV-WITHDRAW-A",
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
    row: "PG-SCOPE",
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
  { id: "ABL-B9", file: "admission.ts", row: "PG-ATT-INCOMP.a", edit: (text) => once(text, "  (rule.accounts !== null && (request.account === null || !listed(rule.accounts, request.account))) ||\n", "") },
  {
    id: "ABL-B10",
    file: "admission.ts",
    row: "PG-ALLOW-DISJOINT.a",
    edit: (text) => once(text, ALLOW_LINE, `    if (rule.kind === "allow" && !matchesAccount(rule, request.account)) appendOwn(denies, rule.ruleId);\n${ALLOW_LINE}`),
  },
  { id: "ABL-B11", file: "admission.ts", row: "PG-CONSENT-COMBINED.a2", edit: (text) => once(text, '      if (rule.consent === "required") consentRequired = true;\n', "") },
  // Review B-01 observations.mjs: the pair itself must detect all three mutations.
  {
    id: "ABL-B12", file: "coordinator.ts", row: "RV-PAIR.APPROVE.APPROVE",
    edit: (text) => once(text,
      'reason: "already_attempted" as const, attemptId: admitted.attemptId, receipt: admitted.receipt',
      'reason: "already_attempted" as const, attemptId: admitted.attemptId, receipt: PrimordialObjectFreeze({ ...admitted.receipt })'),
  },
  {
    id: "ABL-B13", file: "state.ts", row: "RV-PAIR.APPROVE.APPROVE",
    edit: (text) => once(text, "record.version = plan.basis + 1;\n    appendOwn(record.actionAttempts, row);", "appendOwn(record.actionAttempts, row);"),
  },
  {
    id: "ABL-B14", file: "state.ts", row: "RV-PAIR.APPROVE.APPROVE",
    edit: (text) => once(text, "record.version = plan.basis + 1;\n    row.handoff = handoff;", "row.handoff = handoff;"),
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
  const rows = ABLATIONS.map((ablation) => ablation.row);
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
        const ablated = child(root, [ablation.row]);
        out[ablation.id] = `${ablated[ablation.row] === MANIFEST.rows[ablation.row]?.observation ? "green" : "red"}=${ablation.row}`;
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
  for (const ablation of ABLATIONS) assert.ok(MANIFEST.rows[ablation.row] !== undefined && !ablation.row.startsWith("ABL"), ablation.id);
});

for (const { name, run } of familyCases(RUNS, ["ABL-"])) test(name, run);
