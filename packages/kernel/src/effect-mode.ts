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
import type { AuthenticatedCaller } from "./identity.ts";
import type { OperationContractPort } from "./operation-port.ts";
import type { RefusalRecord } from "./refusal.ts";
import type { Result } from "./result.ts";

const PrimordialObjectFreeze = Object.freeze;
const PrimordialRangeError = RangeError;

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
  if (hostMember(configuration, "admission") !== undefined) {
    throw new PrimordialRangeError("Effect mode has no test admission: K2.2b admits through policy rules, consent and the dispatch owner");
  }
  const access = effectModeAccess();
  const coordinator = new ExecutionCoordinator(options);
  const limit = hostMember(configuration, "effectsPerOutcome") ?? DEFAULT_EFFECTS_PER_OUTCOME;
  access.install(coordinator, configuration.adapter, configuration.contracts, limit as number);
  const effects: EffectTestFacade = PrimordialObjectFreeze({
    inspectEffects: (caller: AuthenticatedCaller, executionId: string): Result<EffectsView, RefusalRecord> => access.inspect(coordinator, caller, executionId),
    pendingEffects: (): EffectKey[] => access.pending(coordinator),
    attemptEffect: (owner: DispatchOwner, key: EffectKey): EffectAttemptAnswer => access.attempt(coordinator, owner, key),
    claimDispatch: (): DispatchOwner => access.claim(coordinator),
    addPolicyRule: (rule: unknown): PolicyChange => access.addRule(coordinator, rule),
    removePolicyRule: (scope: string, ruleId: string): PolicyChange => access.removeRule(coordinator, scope, ruleId),
    inspectPolicy: (scope: string): PolicyView => access.policy(coordinator, scope),
    decideConsent: (approver: Approver, request: unknown): Result<ConsentAnswer, RefusalRecord> => access.consent(coordinator, approver, request),
    withdrawEffect: (caller: AuthenticatedCaller, key: unknown): Result<WithdrawAnswer, RefusalRecord> => access.withdraw(coordinator, caller, key),
  });
  return PrimordialObjectFreeze({ coordinator, effects });
}
