/**
 * HOST-INPUT-01, HI-1/HI-5: the brand on the copied types (design 01 §8.4). Type-checked only; never run.
 *
 * For every copied type, nested ones included, a complete brandless twin declares every field with the
 * copy's own field types (nested copies keep their copied types, so only the outer brand is missing).
 * Each `@ts-expect-error` below must be satisfied by the missing brand alone: `host-input-guard.test.ts`
 * deletes the brand member from `host-input.ts` in memory and requires TypeScript to report every one of
 * these directives as unused. The positive controls at the end show that a real copy is accepted by every
 * private consumer named here.
 */

import type { EffectAccess, ExecutionCoordinator } from "../../src/coordinator.ts";
import type { DispatchOwner } from "../../src/effect-dispatch.ts";
import { readPolicyRule } from "../../src/admission.ts";
import type { LocatedIssue } from "../../src/envelope.ts";
import {
  parseCopiedBytes,
  reachesScope,
  type CopiedApprover,
  type CopiedAttemptRequest,
  type CopiedAvailability,
  type CopiedBytes,
  type CopiedCaller,
  type CopiedConsentRequest,
  type CopiedCreateRequest,
  type CopiedDispatchOptions,
  type CopiedEffectKey,
  type CopiedFailureReport,
  type CopiedInputContent,
  type CopiedInputRequest,
  type CopiedPolicyRule,
  type CopiedPolicyScope,
  type CopiedRecoveryRequest,
  type CopiedRuleKey,
  type CopiedRuleList,
  type CopiedRuleMember,
  type CopiedTimerKey,
} from "../../src/host-input.ts";
import { captureAttempt, captureRecovery } from "../../src/outcome.ts";
import type { KernelState } from "../../src/state.ts";
import type { ValueAcceptance } from "../../src/value-types.ts";

// -- Complete brandless twins ---------------------------------------------------------------------------------

interface CallerTwin {
  readonly namespace: string;
  readonly scopes: readonly string[];
  readonly controlScopes: readonly string[] | undefined;
  readonly cancelScopes: readonly string[] | undefined;
}
interface ApproverTwin extends CallerTwin {
  readonly approveScopes: readonly string[] | undefined;
}
interface BytesTwin {
  readonly copied: ValueAcceptance<Uint8Array>;
}
interface InputContentTwin {
  readonly kind: unknown;
  readonly payload: CopiedBytes | undefined;
  readonly subscriptionClass: unknown;
}
interface CreateRequestTwin {
  readonly creationKey: unknown;
  readonly scope: unknown;
  readonly definitionRevision: unknown;
  readonly runtimeContractRevision: unknown;
  readonly progressCodec: unknown;
  readonly authorityContext: CopiedBytes | undefined;
  readonly initialInput: CopiedInputContent | null;
  readonly executionDeadline: unknown;
}
interface InputRequestTwin extends InputContentTwin {
  readonly destination: unknown;
  readonly requestKey: unknown;
}
interface DispatchOptionsTwin {
  readonly bound: unknown;
}
interface AttemptRequestTwin {
  readonly activationId: unknown;
  readonly writerEpoch: unknown;
}
interface FailureReportTwin extends AttemptRequestTwin {
  readonly diagnostic: unknown;
}
interface AvailabilityTwin {
  readonly definitionRevisions: CopiedBytes | undefined;
  readonly runtimeContractRevisions: CopiedBytes | undefined;
  readonly progressCodecs: CopiedBytes | undefined;
}
interface RecoveryRequestTwin {
  readonly activationId: unknown;
  readonly available: CopiedAvailability | null;
}
interface TimerKeyTwin {
  readonly executionId: unknown;
  readonly kind: unknown;
  readonly generation: unknown;
}
interface EffectKeyTwin {
  readonly executionId: unknown;
  readonly effectId: unknown;
}
interface ConsentRequestTwin extends EffectKeyTwin {
  readonly contract: unknown;
  readonly decision: unknown;
}
interface PolicyRuleTwin {
  readonly ruleId: CopiedRuleMember;
  readonly contract: CopiedRuleMember;
  readonly scope: CopiedRuleMember;
  readonly kind: CopiedRuleMember;
  readonly operation: CopiedRuleMember;
  readonly accounts: CopiedRuleList;
  readonly revisions: CopiedRuleList;
  readonly consent: CopiedRuleMember;
}
interface RuleKeyTwin {
  readonly scope: unknown;
  readonly ruleId: unknown;
}
interface PolicyScopeTwin {
  readonly scope: unknown;
}

declare const callerTwin: CallerTwin;
declare const approverTwin: ApproverTwin;
declare const bytesTwin: BytesTwin;
declare const inputContentTwin: InputContentTwin;
declare const createRequestTwin: CreateRequestTwin;
declare const inputRequestTwin: InputRequestTwin;
declare const dispatchOptionsTwin: DispatchOptionsTwin;
declare const attemptRequestTwin: AttemptRequestTwin;
declare const failureReportTwin: FailureReportTwin;
declare const availabilityTwin: AvailabilityTwin;
declare const recoveryRequestTwin: RecoveryRequestTwin;
declare const timerKeyTwin: TimerKeyTwin;
declare const effectKeyTwin: EffectKeyTwin;
declare const consentRequestTwin: ConsentRequestTwin;
declare const policyRuleTwin: PolicyRuleTwin;
declare const ruleKeyTwin: RuleKeyTwin;
declare const policyScopeTwin: PolicyScopeTwin;

// Real copies, for the positive controls and for the other argument of a two-copy consumer.
declare const caller: CopiedCaller;
declare const approver: CopiedApprover;
declare const bytes: CopiedBytes;
declare const attempt: CopiedAttemptRequest;
declare const recovery: CopiedRecoveryRequest;
declare const effectKey: CopiedEffectKey;
declare const consent: CopiedConsentRequest;
declare const rule: CopiedPolicyRule;
declare const ruleKey: CopiedRuleKey;
declare const policyScope: CopiedPolicyScope;

declare const access: EffectAccess;
declare const coordinator: ExecutionCoordinator;
declare const state: KernelState;
declare const owner: DispatchOwner;
declare const issues: LocatedIssue[];

// -- Each twin is not its copied type -------------------------------------------------------------------------

export function twinsAreNotCopies(): unknown[] {
  // @ts-expect-error a brandless caller is not a CopiedCaller
  const a: CopiedCaller = callerTwin;
  // @ts-expect-error a brandless approver is not a CopiedApprover
  const b: CopiedApprover = approverTwin;
  // @ts-expect-error a brandless byte root is not a CopiedBytes
  const c: CopiedBytes = bytesTwin;
  // @ts-expect-error brandless input content is not a CopiedInputContent
  const d: CopiedInputContent = inputContentTwin;
  // @ts-expect-error a brandless creation request is not a CopiedCreateRequest
  const e: CopiedCreateRequest = createRequestTwin;
  // @ts-expect-error a brandless input request is not a CopiedInputRequest
  const f: CopiedInputRequest = inputRequestTwin;
  // @ts-expect-error brandless dispatch options are not CopiedDispatchOptions
  const g: CopiedDispatchOptions = dispatchOptionsTwin;
  // @ts-expect-error a brandless attempt request is not a CopiedAttemptRequest
  const h: CopiedAttemptRequest = attemptRequestTwin;
  // @ts-expect-error a brandless failure report is not a CopiedFailureReport
  const i: CopiedFailureReport = failureReportTwin;
  // @ts-expect-error brandless availability is not a CopiedAvailability
  const j: CopiedAvailability = availabilityTwin;
  // @ts-expect-error a brandless recovery request is not a CopiedRecoveryRequest
  const k: CopiedRecoveryRequest = recoveryRequestTwin;
  // @ts-expect-error a brandless timer key is not a CopiedTimerKey
  const l: CopiedTimerKey = timerKeyTwin;
  // @ts-expect-error a brandless Effect key is not a CopiedEffectKey
  const m: CopiedEffectKey = effectKeyTwin;
  // @ts-expect-error a brandless consent request is not a CopiedConsentRequest
  const n: CopiedConsentRequest = consentRequestTwin;
  // @ts-expect-error a brandless rule is not a CopiedPolicyRule
  const o: CopiedPolicyRule = policyRuleTwin;
  // @ts-expect-error a brandless rule key is not a CopiedRuleKey
  const p: CopiedRuleKey = ruleKeyTwin;
  // @ts-expect-error a brandless policy scope is not a CopiedPolicyScope
  const q: CopiedPolicyScope = policyScopeTwin;
  return [a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p, q];
}

// -- No private consumer takes a twin -------------------------------------------------------------------------

export function consumersRefuseTwins(): unknown[] {
  return [
    // @ts-expect-error reachesScope takes a copied caller
    reachesScope(callerTwin, "tenant-a"),
    // @ts-expect-error the listing takes a copied caller
    state.visibleExecutionIds(callerTwin),
    // @ts-expect-error readPolicyRule takes the facade's snapshot
    readPolicyRule(policyRuleTwin),
    // @ts-expect-error the takeover and protocol-failure reader takes a copied request
    captureAttempt(attemptRequestTwin, issues),
    // @ts-expect-error the recovery reader takes a copied request
    captureRecovery(recoveryRequestTwin, issues),
    // @ts-expect-error a copied byte root only
    parseCopiedBytes(bytesTwin),
    // @ts-expect-error EffectAccess.inspect takes a copied caller
    access.inspect(coordinator, callerTwin, "execution"),
    // @ts-expect-error EffectAccess.attempt takes a copied key
    access.attempt(coordinator, owner, effectKeyTwin),
    // @ts-expect-error EffectAccess.addRule takes the snapshot
    access.addRule(coordinator, policyRuleTwin),
    // @ts-expect-error EffectAccess.removeRule takes copied scalars
    access.removeRule(coordinator, ruleKeyTwin),
    // @ts-expect-error EffectAccess.policy takes a copied scalar
    access.policy(coordinator, policyScopeTwin),
    // @ts-expect-error EffectAccess.consent takes a copied approver
    access.consent(coordinator, approverTwin, consent),
    // @ts-expect-error EffectAccess.consent takes a copied request
    access.consent(coordinator, approver, consentRequestTwin),
    // @ts-expect-error EffectAccess.withdraw takes a copied caller
    access.withdraw(coordinator, callerTwin, effectKey),
    // @ts-expect-error EffectAccess.withdraw takes a copied key
    access.withdraw(coordinator, caller, effectKeyTwin),
  ];
}

// -- Positive controls: a real copy is accepted where the consumer expects it -------------------------------

export function consumersTakeCopies(): unknown[] {
  return [
    reachesScope(caller, "tenant-a"),
    state.visibleExecutionIds(caller),
    readPolicyRule(rule),
    captureAttempt(attempt, issues),
    captureRecovery(recovery, issues),
    parseCopiedBytes(bytes),
    access.inspect(coordinator, caller, "execution"),
    access.attempt(coordinator, owner, effectKey),
    access.addRule(coordinator, rule),
    access.removeRule(coordinator, ruleKey),
    access.policy(coordinator, policyScope),
    access.consent(coordinator, approver, consent),
    access.withdraw(coordinator, caller, effectKey),
  ];
}
