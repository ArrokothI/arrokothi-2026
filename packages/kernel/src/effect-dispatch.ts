/**
 * K2.1 Effect mode: the identities, records, views and adapter boundary of accepted Effect intents and
 * their physical attempts. Internal: `index.ts` re-exports nothing from this module, and only the test
 * factory (`effect-mode.ts`) can switch a coordinator into Effect mode (owner choice 01, decision 4).
 *
 * `mental-model/concepts/actions.md` owns the terms; `mechanisms/execution-cycle.md` owns the Outcome
 * decision that records intents; `mechanisms/actions.md` owns admission and sending. K2.1 implements
 * only intents, their same-Outcome binding, dispatch from committed records behind a named **test**
 * admission, and attempt records (design 01 and design 02 of `docs/development/work/K2.1/`). K2.2a adds
 * the operation-contract check (`operation-port.ts`) and the permanent validation refusal record (designs
 * A-01 to A-03 of `docs/development/work/K2.2/`). K2.2b replaces the test admission with production
 * admission (design B-01, owner choice B-01): policy rules (`admission.ts`), exact consent, withdrawal,
 * the dispatch epoch, and an attempt row that is the admission record, with its receipt and acceptance
 * position. Settlement, evidence and result ingress are K2.3's.
 *
 * This module imports nothing from `outcome.ts`: the dispatcher builds every request from committed
 * Kernel records, so no proposal type is reachable from the send path (K21-5's structural guard).
 *
 * ## Identities (K1.1 rules: pure functions of accepted identities, injective packing, no counter)
 *
 * - An **Effect ID** names one logical request: `effect-` + the packed Execution ID, Activation ID and
 *   proposal key. One Outcome is accepted per Activation ID and keys are unique within it, so the ID is
 *   unique within its Execution; it is strictly longer than its own key, so the two never coincide.
 * - An **attempt ID** names one physical attempt: `effect-attempt-` + the packed Effect ID and ordinal.
 *   K2.1 allows one attempt per Effect, so the ordinal is always 1.
 *
 * ## The binding is provisional (owner choice 01, decision 2)
 *
 * A same-Outcome Effect reference in a wait is accepted as an inert dependency slot (all three W-1
 * fields `null`, which no Event matches) plus an isolated `EffectBinding` retained with the intents.
 * This is K2.1's test-mode representation: it is not a result-Event field, not a correlation contract
 * and not a fourth W-1 selector. K2.3 may replace both when it defines result ingress.
 */

import type { PolicyRule } from "./admission.ts";
import { packIdentity } from "./identity.ts";
import type { AuthenticatedCaller, Receipt } from "./identity.ts";
import type { BoundaryValue } from "./value-types.ts";

const PrimordialObjectFreeze = Object.freeze;

// -- Branded internal identities ------------------------------------------------

/** One logical request's identity within its Execution (ID-5). */
export type EffectId = string & { readonly __brand: "EffectId" };
/** One physical attempt's identity under its Effect. Never an Effect ID. */
export type ActionAttemptId = string & { readonly __brand: "ActionAttemptId" };

export const effectIdOf = (executionId: string, activationId: string, proposalKey: string): EffectId =>
  `effect-${packIdentity([executionId, activationId, proposalKey])}` as EffectId;

export const attemptIdOf = (effectId: EffectId, ordinal: number): ActionAttemptId =>
  `effect-attempt-${packIdentity([effectId, `${ordinal}`])}` as ActionAttemptId;

// -- Retained records -------------------------------------------------------------

/** One accepted intent: the immutable logical action an accepted Effect created. Frozen. */
export interface EffectIntentRecord {
  readonly effectId: EffectId;
  readonly proposalKey: string;
  /** The Activation whose accepted Outcome created it. */
  readonly activationId: string;
  readonly family: "operation";
  readonly operation: string;
  readonly operationRevision: string;
  readonly input: BoundaryValue;
  /**
   * K2.2a: the canonical JSON text of `input`, exactly as the Outcome's acceptance captured it. The
   * operation-contract port receives this text; it is in no view.
   */
  readonly inputText: string;
  /** K2.2b: the account the proposal named, stored exactly; `null` when it named none. */
  readonly account: string | null;
  /** K2.2b: the resource version the proposal named, stored exactly; `null` when it named none. */
  readonly resourceVersion: string | null;
  /** The Outcome-acceptance receipt: the same decision. Never proof of an attempt's authorization. */
  readonly receipt: Receipt;
}

/** The provisional same-Outcome binding of one wait dependency slot to an Effect. Frozen. */
export interface EffectBinding {
  /** The wait generation the accepting Outcome registered. */
  readonly generation: number;
  /** The inert slot's index among the wait's dependency alternatives. */
  readonly dependencyIndex: number;
  readonly proposalKey: string;
  readonly effectId: EffectId;
}

export type AttemptHandoff = "pending" | "handed_off" | "failed";

// -- Views --------------------------------------------------------------------------

export interface EffectIntentView {
  readonly effectId: string;
  readonly proposalKey: string;
  readonly activationId: string;
  readonly family: "operation";
  readonly operation: string;
  readonly operationRevision: string;
  readonly input: BoundaryValue;
  readonly account: string | null;
  readonly resourceVersion: string | null;
  readonly receipt: Receipt;
}

export interface EffectBindingView {
  readonly generation: number;
  readonly dependencyIndex: number;
  readonly proposalKey: string;
  readonly effectId: string;
}

/**
 * K2.2b: the receipt of one admission (design B-01 §1.7). Internal: the public `ReceiptBoundary` union is
 * unchanged until Effects go public (K2.3). Its position is the Execution's acceptance position, which
 * orders the admission against the Outcome that created the intent, any consent decision or withdrawal,
 * and later exchanges. Frozen; minted only by `mintAdmissionReceipt`.
 */
export interface AdmissionReceipt {
  readonly boundary: "effect_admission";
  readonly token: string;
  readonly position: number;
}

/** K2.2b: the policy an admission was decided under, read at the commit. Frozen. */
export interface AttemptPolicy {
  /** The authority scope whose rules applied: the Execution's. */
  readonly scope: string;
  /** That scope's policy version at the commit. */
  readonly version: number;
  /** The matching allow rules, sorted. */
  readonly allows: readonly string[];
  /** Every attenuation of the operation, all satisfied, sorted. */
  readonly attenuations: readonly string[];
}

/**
 * One physical attempt as inspection shows it. K2.2b: the row is the admission record. It carries the
 * decision it rests on (the contract, the policy and any consent) and its admission receipt. The
 * dispatch epoch it was recorded under is retained but shown only to the host.
 *
 * `handoff` reports the adapter call only: `failed` establishes no external failure and authorizes no
 * retry. `evidence` is `"none"`: no evidence of the external result has been accepted, so the result is
 * unknown and the intent's obligation stands (K2.1 design 02 § 6). K2.3 replaces it.
 */
export interface ActionAttemptView {
  readonly attemptId: string;
  readonly effectId: string;
  readonly ordinal: number;
  /** K2.2a: the operation contract the check answered `valid` with: the declared revision's digest. */
  readonly contract: string;
  readonly policy: AttemptPolicy;
  /** The approval the commit used, when an attenuation required consent; otherwise `null`. */
  readonly consent: { readonly position: number } | null;
  readonly receipt: AdmissionReceipt;
  readonly handoff: AttemptHandoff;
  readonly failure: string | null;
  readonly evidence: "none";
}

/**
 * K2.2b: one consent decision (design B-01 §1.4). Keyed by (Effect ID, contract); the first decision for
 * a pair is final. It copies the exact action it binds and names the approver. It takes an acceptance
 * position and mints no receipt. Frozen; the record and its view are the same object.
 */
export interface ConsentRecord {
  readonly effectId: string;
  readonly contract: string;
  readonly decision: "approve" | "deny";
  /** The approver's namespace, from the host's authentication. */
  readonly approver: string;
  readonly position: number;
  readonly operation: string;
  readonly operationRevision: string;
  readonly account: string | null;
  readonly resourceVersion: string | null;
  readonly input: BoundaryValue;
}

/** K2.2b: one withdrawal (design B-01 §1.5). Permanent for its Effect. Frozen; record and view alike. */
export interface WithdrawalRecord {
  readonly effectId: string;
  /** The withdrawing caller's namespace. */
  readonly withdrawer: string;
  readonly position: number;
}

/**
 * K2.2a: one permanent validation refusal (design A-01 §1.4). The Effect is never attempted, now or
 * later, and a later declaration does not revive it. It has no receipt or acceptance position and is
 * not an admission record. Its issues name only input locations the caller of the intent can see.
 */
export interface ActionRefusalView {
  readonly effectId: string;
  readonly verdict: "retired_revision" | "invalid_input" | "unknown_operation" | "unknown_revision";
  /** The declared revision's contract; `null` when the operation or revision is unknown. */
  readonly contract: string | null;
  readonly issues: readonly string[];
}

export interface EffectsView {
  /** Accepted intents, in Outcome-acceptance order and, within one Outcome, as proposed. */
  readonly intents: readonly EffectIntentView[];
  readonly bindings: readonly EffectBindingView[];
  /** Physical attempts, in the order they were recorded. */
  readonly attempts: readonly ActionAttemptView[];
  /** K2.2a: validation refusals, in the order they were recorded. */
  readonly refusals: readonly ActionRefusalView[];
  /** K2.2b: consent decisions, in acceptance order. */
  readonly consents: readonly ConsentRecord[];
  /** K2.2b: withdrawals, in acceptance order. */
  readonly withdrawals: readonly WithdrawalRecord[];
}

// -- Dispatch ownership, the adapter and the answers ----------------------------------

/**
 * K2.2b: the capability to record admissions in one coordinator (design B-01 §1.6). `claimDispatch` makes
 * a fresh frozen one and supersedes every earlier one; it is compared by object identity only.
 */
export interface DispatchOwner {
  readonly epoch: number;
}

/** The exact request one attempt hands the adapter, built from committed records. Frozen. */
export interface ActionRequest {
  readonly executionId: string;
  readonly effectId: string;
  readonly attemptId: string;
  readonly operation: string;
  readonly operationRevision: string;
  readonly input: BoundaryValue;
  /** K2.2b: the intent's account, exactly; `null` when it names none. */
  readonly account: string | null;
  /** K2.2b: the intent's resource version, exactly; `null` when it names none. */
  readonly resourceVersion: string | null;
}

/**
 * The Kernel-created capability one attempt's adapter reports through, bound to that exact attempt.
 * The first report wins; a synchronous throw from `invoke` is an implicit `failed`. Each method returns
 * normally and works without a receiver.
 */
export interface ActionReport {
  handedOff(): void;
  failed(reason: unknown): void;
}

/** The trusted adapter of the test assembly: like a Driver's `deliver`, it returns `undefined`. */
export interface ActionAdapter {
  invoke(request: ActionRequest, report: ActionReport): undefined;
}

export interface EffectKey {
  readonly executionId: string;
  readonly effectId: string;
}

/** K2.2b: the answers of `attemptEffect` (design B-01 §1.2). Only the last records an admission. */
export type EffectAttemptAnswer =
  | {
      readonly attempted: false;
      readonly reason:
        | "stale_dispatcher"
        | "unknown_effect"
        | "execution_ended"
        | "not_committed"
        | "refused"
        | "withdrawn"
        | "admission_in_progress"
        | "contract_unavailable";
    }
  | { readonly attempted: false; readonly reason: "already_attempted"; readonly attemptId: string; readonly receipt: AdmissionReceipt }
  | { readonly attempted: false; readonly reason: "denied"; readonly policy: "deny" | "no_allow" | "attenuation"; readonly rules: readonly string[] }
  | { readonly attempted: false; readonly reason: "consent_required"; readonly contract: string }
  | { readonly attempted: false; readonly reason: "consent_denied"; readonly position: number }
  | { readonly attempted: true; readonly attemptId: string; readonly handoff: AttemptHandoff; readonly receipt: AdmissionReceipt };

/** K2.2b: one policy change's answer. `changed: false` is an identical re-add: the version is unchanged. */
export type PolicyChange =
  | { readonly accepted: true; readonly changed: boolean; readonly scope: string; readonly ruleId: string; readonly version: number }
  | { readonly accepted: false; readonly code: string; readonly path: string };

/** K2.2b: one scope's rules as the host reads them: its version and its rules, sorted by rule ID. */
export interface PolicyView {
  readonly scope: string;
  readonly version: number;
  readonly rules: readonly PolicyRule[];
}

/** K2.2b: what an approver sends. */
export interface ConsentRequest {
  readonly executionId: string;
  readonly effectId: string;
  readonly contract: string;
  readonly decision: "approve" | "deny";
}

/**
 * K2.2b: an approver. Internal: it extends the public `AuthenticatedCaller` with the approve power, so
 * that type is unchanged (owner choice B-01, Q6). The entry copy requires own data for a supplied approveScopes.
 */
export interface Approver extends AuthenticatedCaller {
  readonly approveScopes?: readonly string[];
}

/** K2.2b: `decideConsent`'s answers. A repeat returns the original record, the same object. */
export type ConsentAnswer =
  | {
      readonly accepted: false;
      readonly reason: "unknown_effect" | "not_authorized" | "malformed_request" | "execution_ended" | "not_committed" | "refused" | "withdrawn" | "already_attempted";
    }
  | { readonly accepted: true; readonly repeated: boolean; readonly consent: ConsentRecord };

/** K2.2b: `withdrawEffect`'s answers. After admission it records nothing: the action may have run. */
export type WithdrawAnswer =
  | { readonly withdrawn: false; readonly reason: "unknown_effect" | "not_authorized" | "execution_ended" | "not_committed" | "refused" }
  | { readonly withdrawn: false; readonly reason: "may_have_acted"; readonly attemptId: string; readonly receipt: AdmissionReceipt }
  | { readonly withdrawn: true; readonly repeated: boolean; readonly withdrawal: WithdrawalRecord };

/** The fixed text an adapter failure keeps when its reason is not a primitive string. */
export const ADAPTER_FAILURE_FALLBACK = "Action adapter failed";

// -- Builders -------------------------------------------------------------------------

/**
 * K2.2b: the one place an admission receipt comes into existence, beside `mintReceipt` and with its token
 * rule: the boundary's prefix, the Execution ID and the acceptance position.
 */
export const mintAdmissionReceipt = (position: number, executionId: string): AdmissionReceipt =>
  PrimordialObjectFreeze({ boundary: "effect_admission" as const, token: `adm:${executionId}:${position}`, position });

/** The exact request of one recorded attempt, from its committed intent. */
export const requestOf = (executionId: string, intent: EffectIntentRecord, attemptId: ActionAttemptId): ActionRequest =>
  PrimordialObjectFreeze({
    executionId,
    effectId: intent.effectId,
    attemptId,
    operation: intent.operation,
    operationRevision: intent.operationRevision,
    input: intent.input,
    account: intent.account,
    resourceVersion: intent.resourceVersion,
  });
