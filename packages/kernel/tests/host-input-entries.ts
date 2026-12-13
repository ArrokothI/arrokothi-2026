/**
 * HOST-INPUT-01: the entry table (design 01 §2.1, §8.1 and §8.4).
 *
 * One row per public entry: the 13 `ExecutionCoordinator` methods and the 9 members of the Effect-mode
 * facade, in their numbering. A row names the entry's source parameters in order, each with its role, the
 * copier the entry calls and the host parameters that copier takes, in argument order, and how the entry
 * answers a refused copy.
 *
 * - `host`: a host input; the copy is its only reference in the body (R1).
 * - `capability`: a Kernel capability (`SubmissionGrant`, `DispatchOwner`), compared by identity.
 * - `envelope`: the Runtime's Outcome envelope, which keeps its own capture rules.
 *
 * `checkEntryCopies` in `zone-analysis.ts` checks the source against this table, and
 * `host-input-entries.test.ts` checks the table against the runtime surface by reflection.
 */

export type ParameterRole = "host" | "capability" | "envelope";

/** How an entry answers a refused copy (design 01 §2.4). */
export type RefusalChannel = "result" | "throw" | "timer" | "attempt" | "rule" | "none";

export interface EntryRow {
  /** The design's entry number. */
  readonly number: number;
  readonly name: string;
  /** `coordinator`: a method of `ExecutionCoordinator`; `facade`: a member of the facade in `effect-mode.ts`. */
  readonly surface: "coordinator" | "facade";
  readonly parameters: readonly { readonly name: string; readonly role: ParameterRole }[];
  /** The copier, or `null` for an entry with no host input. */
  readonly copier: string | null;
  /** The host parameters the copier takes, in argument order. */
  readonly copied: readonly string[];
  readonly refusal: RefusalChannel;
}

const host = (name: string) => ({ name, role: "host" as const });
const capability = (name: string) => ({ name, role: "capability" as const });
const envelope = (name: string) => ({ name, role: "envelope" as const });

export const ENTRY_TABLE: readonly EntryRow[] = [
  { number: 1, name: "createExecution", surface: "coordinator", parameters: [host("caller"), host("request")], copier: "copyCreateEntry", copied: ["caller", "request"], refusal: "result" },
  { number: 2, name: "submitInput", surface: "coordinator", parameters: [host("caller"), host("request")], copier: "copyInputEntry", copied: ["caller", "request"], refusal: "result" },
  { number: 3, name: "dispatch", surface: "coordinator", parameters: [host("caller"), host("executionId"), host("options")], copier: "copyDispatchEntry", copied: ["caller", "executionId", "options"], refusal: "result" },
  { number: 4, name: "redeliver", surface: "coordinator", parameters: [host("caller"), host("executionId")], copier: "copyTargetEntry", copied: ["caller", "executionId"], refusal: "result" },
  { number: 5, name: "inspect", surface: "coordinator", parameters: [host("caller"), host("executionId")], copier: "copyTargetEntry", copied: ["caller", "executionId"], refusal: "result" },
  { number: 6, name: "visibleExecutions", surface: "coordinator", parameters: [host("caller")], copier: "copyCallerEntry", copied: ["caller"], refusal: "throw" },
  { number: 7, name: "submitOutcome", surface: "coordinator", parameters: [host("caller"), envelope("envelope"), capability("submission")], copier: "copyCallerEntry", copied: ["caller"], refusal: "result" },
  { number: 8, name: "requestTakeover", surface: "coordinator", parameters: [host("caller"), host("executionId"), host("request")], copier: "copyTakeoverEntry", copied: ["caller", "executionId", "request"], refusal: "result" },
  { number: 9, name: "recoverExecution", surface: "coordinator", parameters: [host("caller"), host("executionId"), host("request")], copier: "copyRecoveryEntry", copied: ["caller", "executionId", "request"], refusal: "result" },
  { number: 10, name: "reportProtocolFailure", surface: "coordinator", parameters: [host("caller"), host("executionId"), host("report")], copier: "copyFailureEntry", copied: ["caller", "executionId", "report"], refusal: "result" },
  { number: 11, name: "pendingTimers", surface: "coordinator", parameters: [], copier: null, copied: [], refusal: "none" },
  { number: 12, name: "fireTimer", surface: "coordinator", parameters: [host("key")], copier: "copyTimerEntry", copied: ["key"], refusal: "timer" },
  { number: 13, name: "cancelExecution", surface: "coordinator", parameters: [host("caller"), host("executionId")], copier: "copyTargetEntry", copied: ["caller", "executionId"], refusal: "result" },
  { number: 14, name: "inspectEffects", surface: "facade", parameters: [host("caller"), host("executionId")], copier: "copyTargetEntry", copied: ["caller", "executionId"], refusal: "result" },
  { number: 15, name: "pendingEffects", surface: "facade", parameters: [], copier: null, copied: [], refusal: "none" },
  { number: 16, name: "attemptEffect", surface: "facade", parameters: [capability("owner"), host("key")], copier: "copyAttemptEntry", copied: ["key"], refusal: "attempt" },
  { number: 17, name: "claimDispatch", surface: "facade", parameters: [], copier: null, copied: [], refusal: "none" },
  { number: 18, name: "addPolicyRule", surface: "facade", parameters: [host("rule")], copier: "copyRuleEntry", copied: ["rule"], refusal: "rule" },
  { number: 19, name: "removePolicyRule", surface: "facade", parameters: [host("scope"), host("ruleId")], copier: "copyRuleKeyEntry", copied: ["scope", "ruleId"], refusal: "none" },
  { number: 20, name: "inspectPolicy", surface: "facade", parameters: [host("scope")], copier: "copyPolicyScopeEntry", copied: ["scope"], refusal: "none" },
  { number: 21, name: "decideConsent", surface: "facade", parameters: [host("approver"), host("request")], copier: "copyConsentEntry", copied: ["approver", "request"], refusal: "result" },
  { number: 22, name: "withdrawEffect", surface: "facade", parameters: [host("caller"), host("key")], copier: "copyWithdrawEntry", copied: ["caller", "key"], refusal: "result" },
];

/** The host types (R3): a parameter of one of these types is allowed only on a table entry, in `host-input.ts`, or on `mayReachScope`. */
export const HOST_TYPES: readonly string[] = [
  "AuthenticatedCaller",
  "Approver",
  "CreateExecutionRequest",
  "SubmitInputRequest",
  "InputContent",
  "DispatchOptions",
  "TakeoverRequest",
  "RecoveryRequest",
  "CodeAvailability",
  "ProtocolFailureReport",
  "TimerKey",
  "ConsentRequest",
  "EffectKey",
];

/** The copied types (R4): no assertion to one, and no spread of one, outside `host-input.ts`. */
export const COPIED_TYPES: readonly string[] = [
  "CopiedCaller",
  "CopiedApprover",
  "CopiedBytes",
  "CopiedInputContent",
  "CopiedCreateRequest",
  "CopiedInputRequest",
  "CopiedDispatchOptions",
  "CopiedAttemptRequest",
  "CopiedFailureReport",
  "CopiedAvailability",
  "CopiedRecoveryRequest",
  "CopiedTimerKey",
  "CopiedEffectKey",
  "CopiedConsentRequest",
  "CopiedPolicyRule",
  "CopiedRuleKey",
  "CopiedPolicyScope",
];

/**
 * The handoff table (R3b): every private consumer of a copied value, by file, function and parameter
 * position, with the declared type the parameter must have. A function is named as `ownerName` names it,
 * and a member of the `EffectAccess` interface or of the static accessor as `EffectAccess.<member>`.
 */
export const HANDOFFS: readonly { readonly file: string; readonly fn: string; readonly position: number; readonly type: string }[] = [
  { file: "host-input.ts", fn: "reachesScope", position: 0, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "mayControlScope", position: 0, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "mayCancelScope", position: 0, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "mayApproveScope", position: 0, type: "CopiedApprover" },
  { file: "coordinator.ts", fn: "acceptInputContent", position: 0, type: "CopiedInputContent" },
  { file: "coordinator.ts", fn: "acceptCreationContent", position: 0, type: "CopiedCreateRequest" },
  { file: "coordinator.ts", fn: "#visible", position: 0, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "#requireControl", position: 0, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "#requireCancel", position: 0, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "#accept", position: 3, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "#inspectEffects", position: 0, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "#attemptEffect", position: 1, type: "CopiedEffectKey" },
  { file: "coordinator.ts", fn: "#addPolicyRule", position: 0, type: "CopiedPolicyRule" },
  { file: "coordinator.ts", fn: "#removePolicyRule", position: 0, type: "CopiedRuleKey" },
  { file: "coordinator.ts", fn: "#inspectPolicy", position: 0, type: "CopiedPolicyScope" },
  { file: "coordinator.ts", fn: "#decideConsent", position: 0, type: "CopiedApprover" },
  { file: "coordinator.ts", fn: "#decideConsent", position: 1, type: "CopiedConsentRequest" },
  { file: "coordinator.ts", fn: "#withdrawEffect", position: 0, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "#withdrawEffect", position: 1, type: "CopiedEffectKey" },
  { file: "coordinator.ts", fn: "EffectAccess.inspect", position: 1, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "EffectAccess.attempt", position: 2, type: "CopiedEffectKey" },
  { file: "coordinator.ts", fn: "EffectAccess.addRule", position: 1, type: "CopiedPolicyRule" },
  { file: "coordinator.ts", fn: "EffectAccess.removeRule", position: 1, type: "CopiedRuleKey" },
  { file: "coordinator.ts", fn: "EffectAccess.policy", position: 1, type: "CopiedPolicyScope" },
  { file: "coordinator.ts", fn: "EffectAccess.consent", position: 1, type: "CopiedApprover" },
  { file: "coordinator.ts", fn: "EffectAccess.consent", position: 2, type: "CopiedConsentRequest" },
  { file: "coordinator.ts", fn: "EffectAccess.withdraw", position: 1, type: "CopiedCaller" },
  { file: "coordinator.ts", fn: "EffectAccess.withdraw", position: 2, type: "CopiedEffectKey" },
  { file: "outcome.ts", fn: "captureAttempt", position: 0, type: "CopiedAttemptRequest" },
  { file: "outcome.ts", fn: "captureRecovery", position: 0, type: "CopiedRecoveryRequest" },
  { file: "outcome.ts", fn: "captureTextList", position: 0, type: "CopiedBytes | undefined" },
  { file: "state.ts", fn: "visibleExecutionIds", position: 0, type: "CopiedCaller" },
  { file: "admission.ts", fn: "readPolicyRule", position: 0, type: "CopiedPolicyRule" },
];
