/**
 * HOST-INPUT-01, HI-5: no host read after the copy (design 01 §3 and §8.4).
 *
 * `checkEntryCopies` (`zone-analysis.ts`) holds every entry of `host-input-entries.ts` to its shape. This
 * file runs it on the real source, which must be clean, and on each must-fail fixture: an in-memory edit
 * of the real source, applied as the ablation tooling does, that its own rule and no other must report.
 * MF-1d is the positive control: a legal read of the copy is reported by nothing. MF-1e is the late read
 * that ABL-B15 modelled (admission-cases.json maps ABL-B15 to it, and ABL-B16 to MF-1b). MF-8 covers R5.
 *
 * It also runs the brand-removal mutant over `tests/types/host-input-copies.ts`: with the brand member
 * deleted from `host-input.ts`, TypeScript must report every `@ts-expect-error` there as unused, so each
 * directive is satisfied by the brand and by nothing else.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { FIXTURES, HOST_INPUT, once, TYPES } from "./host-input-fixtures.ts";
import { buildZone, checkEntryCopies, SOURCE_ROOT, typeErrors, zoneFiles } from "./zone-analysis.ts";

const zone = buildZone();

test("HI-5: the unmodified source satisfies every entry rule", () => {
  assert.deepEqual(typeErrors(zone), []);
  assert.deepEqual(checkEntryCopies(zone), []);
});

for (const fixture of FIXTURES) {
  test(`HI-5 ${fixture.id}: ${fixture.rule === null ? (fixture.legal ?? "a legal read of the copy is reported by no rule") : `reported by ${[fixture.rule, ...(fixture.also ?? [])].join(" and ")} and by no other rule`}`, () => {
    const edited = fixture.edit(readFileSync(fixture.file, "utf8"));
    const mutated = buildZone(zoneFiles(), new Map([[fixture.file, edited]]), zone);
    const reports = checkEntryCopies(mutated);
    if (fixture.rule === null) {
      assert.deepEqual(reports, []);
      return;
    }
    assert.ok(reports.length > 0, `${fixture.id} is reported`);
    const expected = [fixture.rule, ...(fixture.also ?? [])].sort();
    assert.deepEqual([...new Set(reports.map((item) => item.rule))].sort(), expected, JSON.stringify(reports));
  });
}

/** The program for the type fixtures, with `host-input.ts` optionally replaced. */
const typeProgram = (hostInput?: string): ts.Program => {
  const config = ts.readConfigFile(resolve(SOURCE_ROOT, "../../../tsconfig.json"), ts.sys.readFile);
  const options = ts.parseJsonConfigFileContent(config.config, ts.sys, resolve(SOURCE_ROOT, "../../..")).options;
  const host = ts.createCompilerHost(options, true);
  const edited: ts.CompilerHost = {
    ...host,
    readFile: (name) => (hostInput !== undefined && name === HOST_INPUT ? hostInput : host.readFile(name)),
    getSourceFile: (name, language, onError, create) =>
      hostInput !== undefined && name === HOST_INPUT ? ts.createSourceFile(name, hostInput, language, true) : host.getSourceFile(name, language, onError, create),
  };
  return ts.createProgram([TYPES], options, edited);
};

const diagnosticsOf = (program: ts.Program): ts.Diagnostic[] => {
  const source = program.getSourceFile(TYPES);
  assert.ok(source !== undefined);
  return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)];
};

/** The lines of `host-input-copies.ts` that carry a `@ts-expect-error` directive. */
const directiveLines = (): number[] => {
  const lines = readFileSync(TYPES, "utf8").split("\n");
  const out: number[] = [];
  lines.forEach((line, index) => {
    if (line.includes("// @ts-expect-error")) out.push(index);
  });
  return out;
};

test("HI-5 brand: the type fixtures typecheck, and each brandless twin is refused where a copy is required", () => {
  assert.deepEqual(diagnosticsOf(typeProgram()).map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n")), []);
  assert.ok(directiveLines().length >= 20, "the fixtures hold a directive per copied type and per private consumer");
});

test("HI-5 brand-removal mutant: every directive becomes unused, so the brand and nothing else satisfies it", () => {
  const original = readFileSync(HOST_INPUT, "utf8");
  const brand = "interface Brand {\n  readonly [COPIED]: true;\n}";
  const mutant = once(original, brand, "interface Brand {}");
  const unused = diagnosticsOf(typeProgram(mutant))
    .filter((item) => item.code === 2578)
    .map((item) => item.file!.getLineAndCharacterOfPosition(item.start!).line)
    .sort((left, right) => left - right);
  assert.deepEqual(unused, directiveLines());
});
