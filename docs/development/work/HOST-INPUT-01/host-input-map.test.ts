/**
 * HOST-INPUT-01 (design 01 §3 HI-4, §8.9): the old→new map bounds the reviewer's hunk search.
 *
 * `packages/kernel/tests/host-input-map.json` lists every changed test file, helper, runner, manifest, oracle
 * and fixture in its scope, and every changed row ID of a manifest that existed at the base. This check fails
 * when `git diff --name-status <base>` over the scope (with untracked files, for a working tree) names a path
 * the map lacks or with another status, when the map lists a path that did not change, or when an added,
 * removed or changed row ID of `admission-cases.json`, `sweep/fault-scenarios.ts` or another pre-existing row
 * manifest is not listed, or is listed without having changed.
 *
 * Round 2 (design 02 §4; review 01 HI-R01-05): every `choice01` entry, one per observable change of owner
 * choice 01 (and the inherited-accounts rule), names its base and current observations and the maintained
 * evidence that pins it. Each entry names at least one manifest row or test; each named row exists in its
 * manifest, and each named title occurs in its file.
 *
 * It is a packet check, run by `verification.json` at the candidate, not part of the repository test globs:
 * its base is this packet's base, so a later packet's test changes would otherwise fail it.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../../../..");
const MAP_PATH = "packages/kernel/tests/host-input-map.json";

interface MapDocument {
  readonly base: string;
  readonly scope: readonly string[];
  readonly files: Record<string, { readonly status: string; readonly entries: readonly unknown[] }>;
  readonly manifests: Record<string, Record<string, string>>;
  readonly grammar: Record<string, string>;
  readonly choice01: readonly {
    readonly id: string;
    readonly change: string;
    readonly base: string;
    readonly now: string;
    readonly rows: readonly { readonly manifest: string; readonly id: string }[];
    readonly tests: readonly { readonly file: string; readonly title: string }[];
  }[];
}

const map = JSON.parse(readFileSync(resolve(ROOT, MAP_PATH), "utf8")) as MapDocument;
const git = (...args: string[]): string => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const atBase = (path: string): string | null => {
  try {
    return git("show", `${map.base}:${path}`);
  } catch {
    return null;
  }
};
const now = (path: string): string | null => {
  try {
    return readFileSync(resolve(ROOT, path), "utf8");
  } catch {
    return null;
  }
};

/** The changed paths in the scope: tracked changes against the base, and untracked files as added. */
const changed = (): Map<string, string> => {
  const paths = new Map<string, string>();
  for (const line of git("diff", "--name-status", "--no-renames", map.base, "--", ...map.scope).split("\n")) {
    if (line === "") continue;
    const [status, path] = line.split("\t") as [string, string];
    paths.set(path, status);
  }
  for (const path of git("ls-files", "--others", "--exclude-standard", "--", ...map.scope).split("\n")) {
    if (path !== "") paths.set(path, "A");
  }
  return paths;
};

/** The row IDs a manifest added, removed or changed between the base and now. */
const changedRows = (before: Record<string, unknown>, after: Record<string, unknown>): string[] => {
  const ids = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...ids].filter((id) => JSON.stringify(before[id]) !== JSON.stringify(after[id])).sort();
};
const jsonRows = (text: string): Record<string, unknown> | null => {
  const document = JSON.parse(text) as { rows?: unknown };
  const rows = document.rows;
  if (rows === undefined || rows === null || typeof rows !== "object") return null;
  if (Array.isArray(rows)) return Object.fromEntries(rows.map((row: { id: string }) => [row.id, row]));
  return rows as Record<string, unknown>;
};
/**
 * A fault scenario per `{ name: "…"` entry: its text up to the next scenario or the end of the list, without
 * comment or blank lines, so a comment placed between two scenarios changes neither.
 */
const scenarioRows = (text: string): Record<string, unknown> => {
  const start = text.indexOf("const SCENARIOS: readonly Scenario[] = [");
  const end = text.indexOf("\n  ];", start);
  assert.ok(start >= 0 && end > start, "the scenario list");
  const list = text.slice(start, end);
  const rows: Record<string, unknown> = {};
  const names = [...list.matchAll(/\{ name: "((?:[^"\\]|\\.)*)"/g)];
  names.forEach((match, index) => {
    const next = names[index + 1]?.index ?? list.length;
    rows[match[1]!] = list
      .slice(match.index, next)
      .split("\n")
      .filter((line) => line.trim() !== "" && !line.trim().startsWith("//"))
      .join("\n");
  });
  return rows;
};

test("every changed path in the scope is mapped with its status, and the map lists nothing else", () => {
  const paths = changed();
  const mapped = new Map(Object.entries(map.files).map(([path, entry]) => [path, entry.status]));
  assert.deepEqual([...paths.keys()].filter((path) => !mapped.has(path)).sort(), [], "changed but not mapped");
  assert.deepEqual([...mapped.keys()].filter((path) => !paths.has(path)).sort(), [], "mapped but not changed");
  for (const [path, status] of paths) assert.equal(mapped.get(path), status, path);
  for (const [path, entry] of Object.entries(map.files)) assert.ok(entry.entries.length > 0, `${path} has an entry`);
});

test("every changed row ID of a manifest that existed at the base is mapped, and only those", () => {
  const manifests: Record<string, string[]> = {};
  for (const [path, status] of changed()) {
    if (status !== "M") continue;
    const before = atBase(path);
    const after = now(path);
    assert.ok(before !== null && after !== null, path);
    if (path.endsWith("sweep/fault-scenarios.ts")) {
      manifests[path] = changedRows(scenarioRows(before), scenarioRows(after));
    } else if (path.endsWith(".json")) {
      const rowsBefore = jsonRows(before);
      const rowsAfter = jsonRows(after);
      if (rowsBefore !== null && rowsAfter !== null) manifests[path] = changedRows(rowsBefore, rowsAfter);
    }
  }
  for (const [path, ids] of Object.entries(manifests)) {
    if (ids.length === 0) continue;
    assert.deepEqual(Object.keys(map.manifests[path] ?? {}).sort(), ids, path);
  }
  for (const path of Object.keys(map.manifests)) assert.ok((manifests[path] ?? []).length > 0, `${path} is listed as a manifest with changed rows`);
});

test("the scenario reader sees every fault scenario, so a changed scenario cannot be missed", () => {
  const text = now("packages/kernel/tests/sweep/fault-scenarios.ts");
  assert.ok(text !== null);
  const rows = scenarioRows(text);
  assert.equal(Object.keys(rows).length, [...text.matchAll(/\{ name: "/g)].length);
  assert.equal(Object.keys(rows).length, 104);
});

test("every choice01 entry names maintained evidence, and each named row and test exists", () => {
  assert.ok(map.choice01.length > 0, "the inventory has entries");
  const ids = map.choice01.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length, "entry IDs are unique");
  for (const entry of map.choice01) {
    for (const field of ["change", "base", "now"] as const) assert.ok(entry[field].length > 0, `${entry.id}: ${field}`);
    assert.ok(entry.rows.length + entry.tests.length > 0, `${entry.id} names a manifest row or a test`);
    for (const row of entry.rows) {
      const text = now(row.manifest);
      assert.ok(text !== null, `${entry.id}: ${row.manifest} exists`);
      const rows = jsonRows(text);
      assert.ok(rows !== null && Object.hasOwn(rows, row.id), `${entry.id}: ${row.manifest} has row ${row.id}`);
    }
    for (const named of entry.tests) {
      const text = now(named.file);
      assert.ok(text !== null && text.includes(named.title), `${entry.id}: ${named.file} has the title "${named.title}"`);
    }
  }
});

test("every entry's kind is made of the grammar's kinds", () => {
  for (const [path, entry] of Object.entries(map.files)) {
    for (const item of entry.entries as readonly { readonly kind: string }[]) {
      for (const part of item.kind.split(" + ")) {
        const kind = part.split("=")[0]!;
        assert.ok(Object.hasOwn(map.grammar, kind), `${path}: kind "${kind}" is in the grammar`);
      }
    }
  }
});
