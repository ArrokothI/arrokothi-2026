/**
 * Effect mode's only way in: the internal test factory and its facade (K2.1 brief 01, owner decision 1;
 * owner choice 01, decision 4). K2.2b renames this module from `test-admission.ts` (owner choice B-01,
 * Q6) because it no longer holds a test admission.
 *
 * `index.ts` does not re-export this module and the package `exports` map reaches only `index.ts`, so
 * neither the public entry nor the SDK can make an Effect-mode coordinator. Conformance tests import it
 * by path. The public `ExecutionCoordinator` gains no method: the Effect controls live on the facade this
 * factory returns, which reaches the coordinator's private machinery through `effectModeAccess`.
 *
 * K2.2b (design B-01, owner choice B-01): production admission replaces K2.1's named test admission.
 * `declareTestAdmission` and its hook are gone, and a configuration that still names an `admission` is a
 * `RangeError`, so a stale test cannot run without the hook it relied on. The facade gains the dispatch
 * claim and policy administration (host entries, with no caller, like `pendingEffects`), and consent and
 * withdrawal (caller entries). `attemptEffect` takes the dispatch owner. The factory keeps its name:
 * constructing Effect mode stays test-only, and the public entry refuses Effects until K2.3.
 */

import { effectModeAccess, ExecutionCoordinator, type CoordinatorOptions } from "./coordinator.ts";
import type {
  ActionAdapter,
  Approver,
  ConsentAnswer,
  DispatchOwner,
  EffectAttemptAnswer,
  EffectKey,
  EffectsView,
  PolicyChange,
  PolicyView,
  WithdrawAnswer,
} from "./effect-dispatch.ts";
import { hostMember } from "./envelope.ts";
import {
  copyAttemptEntry,
  copyConsentEntry,
  copyPolicyScopeEntry,
  copyRuleEntry,
  copyRuleKeyEntry,
  copyTargetEntry,
  copyWithdrawEntry,
} from "./host-input.ts";
import type { AuthenticatedCaller } from "./identity.ts";
import type { OperationContractPort } from "./operation-port.ts";
import { mintRefusal, type RefusalRecord } from "./refusal.ts";
import { err, type Result } from "./result.ts";

const PrimordialObjectFreeze = Object.freeze;
const PrimordialRangeError = RangeError;
/** The answer for a key that names no Effect; the coordinator's own `unknown_effect` has the same shape. */
const UNKNOWN_EFFECT_ANSWER: EffectAttemptAnswer = PrimordialObjectFreeze({ attempted: false as const, reason: "unknown_effect" as const });

export type { PolicyKind, PolicyRule } from "./admission.ts";
export type {
  ActionAdapter,
  ActionAttemptView,
  ActionRefusalView,
  ActionReport,
  ActionRequest,
  AdmissionReceipt,
  Approver,
  AttemptPolicy,
  ConsentAnswer,
  ConsentRecord,
  ConsentRequest,
  DispatchOwner,
  EffectAttemptAnswer,
  EffectBindingView,
  EffectIntentView,
  EffectKey,
  EffectsView,
  PolicyChange,
  PolicyView,
  WithdrawAnswer,
  WithdrawalRecord,
} from "./effect-dispatch.ts";
export type { OperationCheckAnswer, OperationCheckRequest, OperationContractPort } from "./operation-port.ts";

/** The Effect controls of one Effect-mode coordinator. */
export interface EffectTestFacade {
  /** The caller's view of one Execution's intents, bindings, attempts, refusals, consents and withdrawals; scoped like `inspect`. */
  inspectEffects(caller: AuthenticatedCaller, executionId: string): Result<EffectsView, RefusalRecord>;
  /** Committed intents with no attempt, refusal or withdrawal. A host entry: no caller. */
  pendingEffects(): EffectKey[];
  /** Attempts one committed intent once, through production admission, under the dispatch owner. A host entry. */
  attemptEffect(owner: DispatchOwner, key: EffectKey): EffectAttemptAnswer;
  /** Claims dispatch: a fresh owner that supersedes every earlier one. A host entry. */
  claimDispatch(): DispatchOwner;
  /** Adds one policy rule to its scope's ledger. A host entry. */
  addPolicyRule(rule: unknown): PolicyChange;
  /** Removes one rule from a scope's ledger. A host entry. */
  removePolicyRule(scope: string, ruleId: string): PolicyChange;
  /** One scope's version and rules, sorted by rule ID. A host read. */
  inspectPolicy(scope: string): PolicyView;
  /** One consent decision for one Effect under one contract; needs visibility and the approve power. */
  decideConsent(approver: Approver, request: unknown): Result<ConsentAnswer, RefusalRecord>;
  /** Withdraws one pending Effect; needs visibility and the cancel power. */
  withdrawEffect(caller: AuthenticatedCaller, key: unknown): Result<WithdrawAnswer, RefusalRecord>;
}

export interface TestEffectConfiguration {
  readonly adapter: ActionAdapter;
  /** K2.2a: the operation-contract port. Required; `check` is read once at installation. */
  readonly contracts: OperationContractPort;
  /** The declared most Effects one Outcome may carry. Default 256. */
  readonly effectsPerOutcome?: number;
  /** K2.2b: retired with the test admission (owner choice B-01, Q6); a configuration naming it is a `RangeError`. */
  readonly admission?: never;
}

const DEFAULT_EFFECTS_PER_OUTCOME = 256;

/** A coordinator in Effect mode, and its facade. Test use only; nothing public reaches it. */
export function createTestEffectCoordinator(
  options: CoordinatorOptions,
  configuration: TestEffectConfiguration,
): { readonly coordinator: ExecutionCoordinator; readonly effects: EffectTestFacade } {
  // K2.2b (owner choice B-01, Q6): a stale `admission` configuration is refused, not ignored.
  if (hostMember(configuration, "admission", "presence")) {
    throw new PrimordialRangeError("Effect mode has no test admission: K2.2b admits through policy rules, consent and the dispatch owner");
  }
  const access = effectModeAccess();
  const coordinator = new ExecutionCoordinator(options);
  const limit = hostMember(configuration, "effectsPerOutcome") ?? DEFAULT_EFFECTS_PER_OUTCOME;
  access.install(coordinator, configuration.adapter, configuration.contracts, limit as number);
  // HOST-INPUT-01: each caller-facing entry copies its host input first and refuses in its existing
  // channel; the private machinery takes only the copies (`host-input.ts`, design 01 §8.3).
  const effects: EffectTestFacade = PrimordialObjectFreeze({
    inspectEffects: (caller: AuthenticatedCaller, executionId: string): Result<EffectsView, RefusalRecord> => {
      const copied = copyTargetEntry(caller, executionId);
      if (!copied.ok) return err(mintRefusal("malformed_value", copied.reason, 0, null));
      return access.inspect(coordinator, copied.actor, copied.target);
    },
    pendingEffects: (): EffectKey[] => access.pending(coordinator),
    attemptEffect: (owner: DispatchOwner, key: EffectKey): EffectAttemptAnswer => {
      const copied = copyAttemptEntry(key);
      // A key that is not plain data names no Effect: answered before the owner check, like an ill-typed one.
      if (!copied.ok) return UNKNOWN_EFFECT_ANSWER;
      return access.attempt(coordinator, owner, copied.given);
    },
    claimDispatch: (): DispatchOwner => access.claim(coordinator),
    addPolicyRule: (rule: unknown): PolicyChange => {
      const copied = copyRuleEntry(rule);
      if (!copied.ok) return PrimordialObjectFreeze({ accepted: false as const, code: copied.code, path: copied.path });
      return access.addRule(coordinator, copied.given);
    },
    // Scalars only: copied at an explicit site, and each keeps its own channel (`invalid_text`, the `RangeError`).
    removePolicyRule: (scope: string, ruleId: string): PolicyChange => {
      const copied = copyRuleKeyEntry(scope, ruleId);
      return access.removeRule(coordinator, copied);
    },
    inspectPolicy: (scope: string): PolicyView => {
      const copied = copyPolicyScopeEntry(scope);
      return access.policy(coordinator, copied);
    },
    decideConsent: (approver: Approver, request: unknown): Result<ConsentAnswer, RefusalRecord> => {
      const copied = copyConsentEntry(approver, request);
      if (!copied.ok) return err(mintRefusal("malformed_value", copied.reason, 0, null));
      return access.consent(coordinator, copied.actor, copied.given);
    },
    withdrawEffect: (caller: AuthenticatedCaller, key: unknown): Result<WithdrawAnswer, RefusalRecord> => {
      const copied = copyWithdrawEntry(caller, key);
      if (!copied.ok) return err(mintRefusal("malformed_value", copied.reason, 0, null));
      return access.withdraw(coordinator, copied.actor, copied.given);
    },
  });
  return PrimordialObjectFreeze({ coordinator, effects });
}
