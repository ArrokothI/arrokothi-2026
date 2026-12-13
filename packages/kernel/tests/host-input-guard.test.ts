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
import { buildZone, checkEntryCopies, SOURCE_ROOT, typeErrors, zoneFiles, type EntryReport } from "./zone-analysis.ts";

const COORDINATOR = resolve(SOURCE_ROOT, "coordinator.ts");
const FACADE = resolve(SOURCE_ROOT, "effect-mode.ts");
const HOST_INPUT = resolve(SOURCE_ROOT, "host-input.ts");
const TYPES = resolve(SOURCE_ROOT, "../tests/types/host-input-copies.ts");

const zone = buildZone();

/** Inserts `insertion` after the first `marker` that follows `signature`; both must occur. */
const after = (text: string, signature: string, marker: string, insertion: string): string => {
  const start = text.indexOf(signature);
  assert.ok(start >= 0 && text.indexOf(signature, start + 1) < 0, `the signature occurs once: ${signature}`);
  const at = text.indexOf(marker, start);
  assert.ok(at > start, `the marker follows the signature: ${marker}`);
  return text.slice(0, at + marker.length) + insertion + text.slice(at + marker.length);
};
/** Inserts `insertion` before the first `marker` that follows `signature`. */
const before = (text: string, signature: string, marker: string, insertion: string): string => {
  const start = text.indexOf(signature);
  assert.ok(start >= 0, `the signature occurs: ${signature}`);
  const at = text.indexOf(marker, start);
  assert.ok(at > start, `the marker follows the signature: ${marker}`);
  return text.slice(0, at) + insertion + text.slice(at);
};
/** Replaces the one occurrence of `find`. */
const once = (text: string, find: string, replacement: string): string => {
  assert.equal(text.split(find).length, 2, `occurs exactly once: ${find}`);
  return text.replace(find, replacement);
};

const CANCEL = "  cancelExecution(caller: AuthenticatedCaller, executionId: string): Result<CancellationDecision, RefusalRecord> {\n";
const INSPECT = "  inspect(caller: AuthenticatedCaller, executionId: string): Result<ExecutionView, RefusalRecord> {\n";
const TARGET = "    const target = copied.target;\n";
const FACADE_REFUSAL = '      if (!copied.ok) return err(mintRefusal("malformed_value", copied.reason, 0, null));\n';

interface Fixture {
  readonly id: string;
  readonly file: string;
  readonly edit: (text: string) => string;
  /** The one rule that must report it, or `null` for the positive control. */
  readonly rule: EntryReport["rule"] | null;
}

const FIXTURES: readonly Fixture[] = [
  { id: "MF-1a", file: COORDINATOR, rule: "R1", edit: (text) => after(text, CANCEL, TARGET, "    const late = caller.namespace;\n") },
  { id: "MF-1b", file: FACADE, rule: "R1", edit: (text) => after(text, "    decideConsent: (approver: Approver, request: unknown)", FACADE_REFUSAL, "      const late = approver.namespace;\n") },
  { id: "MF-1c", file: FACADE, rule: "R1", edit: (text) => after(text, "    attemptEffect: (owner: DispatchOwner, key: EffectKey)", "      if (!copied.ok) return UNKNOWN_EFFECT_ANSWER;\n", "      const late = key.executionId;\n") },
  { id: "MF-1d", file: COORDINATOR, rule: null, edit: (text) => after(text, CANCEL, TARGET, "    const legal = actor.namespace;\n") },
  { id: "MF-1e", file: FACADE, rule: "R1", edit: (text) => after(text, "    withdrawEffect: (caller: AuthenticatedCaller, key: unknown)", FACADE_REFUSAL, "      const late = caller.namespace;\n") },
  { id: "MF-2", file: COORDINATOR, rule: "R2", edit: (text) => before(text, INSPECT, "    const copied = copyTargetEntry(caller, executionId);\n", "    const early = this.#state.executionIds();\n") },
  { id: "MF-3", file: COORDINATOR, rule: "R3", edit: (text) => once(text, "  #visible(caller: CopiedCaller, executionId: string)", "  #visible(caller: AuthenticatedCaller, executionId: string)") },
  { id: "MF-3b", file: COORDINATOR, rule: "R3b", edit: (text) => once(text, "  #withdrawEffect(caller: CopiedCaller, key: CopiedEffectKey)", "  #withdrawEffect(caller: CopiedCaller, key: unknown)") },
  { id: "MF-4", file: COORDINATOR, rule: "R4", edit: (text) => after(text, INSPECT, TARGET, "    const forged = {} as unknown as CopiedCaller;\n") },
  { id: "MF-5", file: COORDINATOR, rule: "R2b", edit: (text) => once(text, CANCEL, CANCEL.replace("executionId: string)", "executionId: string, late = caller.namespace)")) },
  { id: "MF-6", file: COORDINATOR, rule: "R1", edit: (text) => after(text, INSPECT, TARGET, "    const pair = { caller };\n") },
  { id: "MF-7", file: COORDINATOR, rule: "R4", edit: (text) => after(text, INSPECT, TARGET, "    const widened = { ...actor, scopes: [] };\n") },
  { id: "MF-8", file: COORDINATOR, rule: "R5", edit: (text) => after(text, INSPECT, TARGET, "    const bridge = effectModeAccess();\n") },
];

test("HI-5: the unmodified source satisfies every entry rule", () => {
  assert.deepEqual(typeErrors(zone), []);
  assert.deepEqual(checkEntryCopies(zone), []);
});

for (const fixture of FIXTURES) {
  test(`HI-5 ${fixture.id}: ${fixture.rule === null ? "a legal read of the copy is reported by no rule" : `reported by ${fixture.rule} and by no other rule`}`, () => {
    const edited = fixture.edit(readFileSync(fixture.file, "utf8"));
    const mutated = buildZone(zoneFiles(), new Map([[fixture.file, edited]]), zone);
    const reports = checkEntryCopies(mutated);
    if (fixture.rule === null) {
      assert.deepEqual(reports, []);
      return;
    }
    assert.ok(reports.length > 0, `${fixture.id} is reported`);
    assert.deepEqual([...new Set(reports.map((item) => item.rule))], [fixture.rule], JSON.stringify(reports));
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
