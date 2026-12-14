/**
 * HOST-INPUT-01, HI-5: the must-fail fixtures of design 01 §8.4, shared by `host-input-guard.test.ts`, which
 * runs each through `checkEntryCopies`, and `admission-ablation.test.ts`, which maps the retired ABL-B15 and
 * ABL-B16 to the fixtures that now catch the defect they modelled.
 *
 * Each fixture is an in-memory edit of the real source; its own rule and no other must report it. MF-1d is
 * the positive control, a legal read of the copy that no rule reports.
 */

import assert from "node:assert/strict";
import { resolve } from "node:path";
import { SOURCE_ROOT, type EntryReport } from "./zone-analysis.ts";

export const COORDINATOR = resolve(SOURCE_ROOT, "coordinator.ts");
export const FACADE = resolve(SOURCE_ROOT, "effect-mode.ts");
export const HOST_INPUT = resolve(SOURCE_ROOT, "host-input.ts");
export const TYPES = resolve(SOURCE_ROOT, "../tests/types/host-input-copies.ts");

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
export const once = (text: string, find: string, replacement: string): string => {
  assert.equal(text.split(find).length, 2, `occurs exactly once: ${find}`);
  return text.replace(find, replacement);
};

const CANCEL = "  cancelExecution(caller: AuthenticatedCaller, executionId: string): Result<CancellationDecision, RefusalRecord> {\n";
const INSPECT = "  inspect(caller: AuthenticatedCaller, executionId: string): Result<ExecutionView, RefusalRecord> {\n";
const TARGET = "    const target = copied.target;\n";
const FACADE_REFUSAL = '      if (!copied.ok) return err(mintRefusal("malformed_value", copied.reason, 0, null));\n';

export interface Fixture {
  readonly id: string;
  readonly file: string;
  readonly edit: (text: string) => string;
  /** The one rule that must report it, or `null` for a positive control. */
  readonly rule: EntryReport["rule"] | null;
  /** Other rules that must report it too (design 02 §5: a shadowed copier is R2's and R1's), and no others. */
  readonly also?: readonly EntryReport["rule"][];
  /** A positive control's title, when it is not a legal read of the copy. */
  readonly legal?: string;
}

const ALIAS = 'import { copyTargetEntry as originalCopy } from "./host-input.ts";\n';
const INSPECT_COPY = "    const copied = copyTargetEntry(caller, executionId);\n";

export const FIXTURES: readonly Fixture[] = [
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
  // Review 01 HI-R01-07: a local function of the copier's name, hoisted in `inspect`, calls the real copier
  // under an alias and then reads the host caller. The callee is resolved by symbol, so it is not the copier.
  {
    id: "MF-9",
    file: COORDINATOR,
    rule: "R2",
    also: ["R1"],
    edit: (text) =>
      ALIAS +
      after(
        text,
        INSPECT,
        TARGET,
        "    function copyTargetEntry(a: Parameters<typeof originalCopy>[0], id: string) {\n      const snapshot = originalCopy(a, id);\n      void a.namespace;\n      return snapshot;\n    }\n",
      ),
  },
  // Its legal twin: the copier imported under another name and called first is the copier.
  {
    id: "MF-9a",
    file: COORDINATOR,
    rule: null,
    legal: "the copier called first under an import alias is reported by no rule",
    edit: (text) => ALIAS + once(text, INSPECT + INSPECT_COPY, INSPECT + INSPECT_COPY.replace("copyTargetEntry(", "originalCopy(")),
  },
];
