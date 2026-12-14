/**
 * HOST-INPUT-01: the entry copy of every host input (design 01 §2 and §8, as amended for owner choice 01
 * and design check 01).
 *
 * Every public entry of `ExecutionCoordinator` and of the Effect-mode facade passes each host parameter,
 * once, to one copier here as its first statement, and returns the copier's refusal as its second. Private
 * code then reads only the frozen, branded copies this module returns. A copy accepts plain data only:
 * own data members, and for caller lists non-Proxy arrays of own data string elements. Refusals are by
 * position: an accessor, an inherited declared member, a Proxy where a holder or a list is declared, and a
 * Proxy prototype a lookup reaches (only a member that is not owned walks the chain) are refused, without
 * running a getter or a trap and without recording anything. A Proxy at a scalar position becomes a marker,
 * and one at a byte root a byte issue, each answered where that member was answered before. The text and
 * list type rules are the actors' (owner choice 01). `COPY_SCHEMAS` declares what each copier reads.
 *
 * The reader uses only load-time references: `Object.getOwnPropertyDescriptor`, `Object.getPrototypeOf`,
 * `util.types.isProxy`, `Array.isArray`, `Object.freeze`, the markers of `host-marker.ts` (built with
 * `Object.create` and `Object.setPrototypeOf`) and the descriptor readers and `appendOwn` of `own-array.ts`. `getPrototypeOf` of
 * a non-Proxy object and a descriptor query of an ordinary object run no host code. The module holds no
 * mutable state.
 *
 * The limit (017): an interceptor-backed object, such as a `vm` context global over a Proxy sandbox or a
 * native-addon object, is not a Proxy to `util.types.isProxy`, and its descriptor query can run code; an
 * exceptional descriptor query (a module namespace binding in its temporal dead zone) throws out of every
 * entry but one before any state is read. Both are outside the guarantee. The policy-rule snapshot alone
 * keeps a contained failure, `unsupported_form` at `""`, as `readPolicyRule` did before it.
 *
 * Kernel capabilities (`SubmissionGrant`, `DispatchOwner`) and the Runtime's Outcome envelope are not host
 * inputs of this packet: the Kernel compares capabilities by identity, and the envelope keeps its own
 * capture rules.
 */

import { copyByteInput, isProxyValue, parseOwnedBytes } from "./canonical-bytes.ts";
import type { CreateExecutionRequest, DispatchOptions, SubmitInputRequest, TimerKey } from "./coordinator.ts";
import type { Approver, ConsentRequest, EffectKey } from "./effect-dispatch.ts";
import { RULE_MEMBERS } from "./admission.ts";
import { scanScopes, type AuthenticatedCaller } from "./identity.ts";
import type { ProtocolFailureReport, RecoveryRequest, TakeoverRequest } from "./outcome.ts";
import { scalar } from "./host-marker.ts";
import { appendOwn, descriptorValue, isDataDescriptor, readAt } from "./own-array.ts";
import { BOUNDARY_LIMITS, type CanonicalValue, type ValueAcceptance } from "./value-types.ts";

const PrimordialGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const PrimordialGetPrototypeOf = Object.getPrototypeOf;
const PrimordialArrayIsArray = Array.isArray;
const PrimordialObjectFreeze = Object.freeze;
const PrimordialReflectOwnKeys = Reflect.ownKeys;
/** The four load-time roots a member lookup stops at: what every literal, array, function and string inherits. */
const PrimordialObjectPrototype = Object.prototype;
const PrimordialFunctionPrototype = Function.prototype;
const PrimordialArrayPrototype = Array.prototype;
const PrimordialStringPrototype = String.prototype;

// -- Copied types ---------------------------------------------------------------------------------------------

/** The brand. Not exported, so only this module can claim that a value is a copy (static rule R4). */
declare const COPIED: unique symbol;
interface Brand {
  readonly [COPIED]: true;
}

/** A copied caller: every declared member owned, `undefined` for an absent optional list (owner choice 01). */
export interface CopiedCaller extends Brand {
  readonly namespace: string;
  readonly scopes: readonly string[];
  readonly controlScopes: readonly string[] | undefined;
  readonly cancelScopes: readonly string[] | undefined;
}

/** A copied approver: the caller's members plus the approve power. */
export interface CopiedApprover extends CopiedCaller {
  readonly approveScopes: readonly string[] | undefined;
}

/** One byte root, copied at entry and parsed at today's content check (`parseCopiedBytes`). */
export interface CopiedBytes extends Brand {
  readonly copied: ValueAcceptance<Uint8Array>;
}

/** `InputContent`: `null` when the position is absent or fails its gate (a non-null object). */
export interface CopiedInputContent extends Brand {
  readonly kind: unknown;
  readonly payload: CopiedBytes | undefined;
  readonly subscriptionClass: unknown;
}

export interface CopiedCreateRequest extends Brand {
  readonly creationKey: unknown;
  readonly scope: unknown;
  readonly definitionRevision: unknown;
  readonly runtimeContractRevision: unknown;
  readonly progressCodec: unknown;
  readonly authorityContext: CopiedBytes | undefined;
  readonly initialInput: CopiedInputContent | null;
  readonly executionDeadline: unknown;
}

export interface CopiedInputRequest extends CopiedInputContent {
  readonly destination: unknown;
  readonly requestKey: unknown;
}

export interface CopiedDispatchOptions extends Brand {
  readonly bound: unknown;
}

/** `TakeoverRequest`, and `ProtocolFailureReport` with its `diagnostic`. */
export interface CopiedAttemptRequest extends Brand {
  readonly activationId: unknown;
  readonly writerEpoch: unknown;
}

export interface CopiedFailureReport extends CopiedAttemptRequest {
  readonly diagnostic: unknown;
}

/** `CodeAvailability`: `null` when the position is absent or fails its gate (a non-null, non-array object). */
export interface CopiedAvailability extends Brand {
  readonly definitionRevisions: CopiedBytes | undefined;
  readonly runtimeContractRevisions: CopiedBytes | undefined;
  readonly progressCodecs: CopiedBytes | undefined;
}

export interface CopiedRecoveryRequest extends Brand {
  readonly activationId: unknown;
  readonly available: CopiedAvailability | null;
}

export interface CopiedTimerKey extends Brand {
  readonly executionId: unknown;
  readonly kind: unknown;
  readonly generation: unknown;
}

export interface CopiedEffectKey extends Brand {
  readonly executionId: unknown;
  readonly effectId: unknown;
}

export interface CopiedConsentRequest extends CopiedEffectKey {
  readonly contract: unknown;
  readonly decision: unknown;
}

/** One declared policy-rule member as the snapshot saw it, presence kept. */
export interface CopiedRuleMember {
  readonly present: boolean;
  readonly value: unknown;
}

/** A rule list member: the frozen element copies of a non-Proxy dense array, or `null` for "not a list". */
export interface CopiedRuleList {
  readonly present: boolean;
  readonly value: readonly unknown[] | null;
}

/** The facade's policy-rule snapshot (design 01 §8.11). `readPolicyRule` validates it. */
export interface CopiedPolicyRule extends Brand {
  readonly ruleId: CopiedRuleMember;
  readonly contract: CopiedRuleMember;
  readonly scope: CopiedRuleMember;
  readonly kind: CopiedRuleMember;
  readonly operation: CopiedRuleMember;
  readonly accounts: CopiedRuleList;
  readonly revisions: CopiedRuleList;
  readonly consent: CopiedRuleMember;
}

/** `removePolicyRule`'s scalars. */
export interface CopiedRuleKey extends Brand {
  readonly scope: unknown;
  readonly ruleId: unknown;
}

/** `inspectPolicy`'s scalar. */
export interface CopiedPolicyScope extends Brand {
  readonly scope: unknown;
}

// -- The refusal ----------------------------------------------------------------------------------------------

export type HostInputShape = "an accessor" | "inherited" | "a Proxy" | "has a Proxy prototype" | "a list with a hole" | "not a string" | "not a list of strings";

/** A forbidden shape: the first one in argument order, then declared-member order, depth first. */
export interface HostInputRefusal {
  readonly ok: false;
  readonly path: string;
  readonly shape: HostInputShape;
  readonly reason: string;
}

/** The copier's working state: the first fault, and the last member lookup. Kernel-local, never shared. */
interface Reading {
  path: string;
  shape: HostInputShape | null;
  present: boolean;
  value: unknown;
}

const reading = (): Reading => ({ path: "", shape: null, present: false, value: undefined });

const fault = (state: Reading, path: string, shape: HostInputShape): void => {
  state.path = path;
  state.shape = shape;
};

/** The refusal for the first fault. Its text is built from declared names and indices only. */
const refusalOf = (state: Reading): HostInputRefusal => {
  const shape = state.shape as HostInputShape;
  const verb = shape === "has a Proxy prototype" ? shape : `is ${shape}`;
  return PrimordialObjectFreeze({
    ok: false as const,
    path: state.path,
    shape,
    reason: `host input ${state.path} ${verb}; the Kernel accepts plain data only`,
  });
};

// -- The reader -----------------------------------------------------------------------------------------------

const isRoot = (prototype: object): boolean =>
  prototype === PrimordialObjectPrototype || prototype === PrimordialFunctionPrototype || prototype === PrimordialArrayPrototype || prototype === PrimordialStringPrototype;

/** Whether a value may hold members: an object or a function. */
const isHolder = (value: unknown): value is object => (typeof value === "object" && value !== null) || typeof value === "function";

/**
 * A holder position: a Proxy is refused before anything else asks it a question; a primitive owns no
 * members and answers `null`, so every member reads as absent.
 */
const holderOf = (state: Reading, value: unknown, path: string): object | null => {
  if (!isHolder(value)) return null;
  if (isProxyValue(value)) {
    fault(state, path, "a Proxy");
    return null;
  }
  return value;
};

/**
 * One declared member of a non-Proxy holder (design 01 §8.2). An own data member answers its value; an own
 * accessor, a setter alone included, is refused. With no own descriptor the walk takes the prototype: `null`
 * or a load-time root means absent, a Proxy is refused at the holder's path before it is asked anything,
 * and a descriptor found on any other prototype, data or accessor, is refused as inherited.
 */
const lookup = (state: Reading, holder: object | null, key: string, holderPath: string): void => {
  state.present = false;
  state.value = undefined;
  if (holder === null) return;
  walk(state, holder, true, key, holderPath);
};

/**
 * The walk of `lookup` from `start`, which is the holder itself when `own` is true and a non-Proxy prototype
 * of it otherwise. Each object on the way is asked for `key` once.
 */
const walk = (state: Reading, start: object, own: boolean, key: string, holderPath: string): void => {
  const path = `${holderPath}.${key}`;
  let current: object = start;
  let isOwn = own;
  while (true) {
    const descriptor = PrimordialGetOwnPropertyDescriptor(current, key);
    if (descriptor !== undefined) {
      if (!isOwn) fault(state, path, "inherited");
      else if (!isDataDescriptor(descriptor)) fault(state, path, "an accessor");
      else {
        state.present = true;
        state.value = descriptorValue(descriptor);
      }
      return;
    }
    const next = PrimordialGetPrototypeOf(current) as object | null;
    if (next === null || isRoot(next)) return;
    if (isProxyValue(next)) {
      fault(state, holderPath, "has a Proxy prototype");
      return;
    }
    current = next;
    isOwn = false;
  }
};

// The scalar markers (`scalar`, `markedReceived`, `receivedType`) live in `host-marker.ts`, so the identity-text
// helpers of `envelope.ts` can name a marker without depending on this module.

/** A byte root: `undefined` stays `undefined`; anything else is copied once, never parsed here. */
const bytesOf = (value: unknown): CopiedBytes | undefined => {
  if (value === undefined) return undefined;
  const copied = copyByteInput(value, BOUNDARY_LIMITS.canonicalBytes);
  return PrimordialObjectFreeze({ copied: PrimordialObjectFreeze(copied) }) as CopiedBytes;
};

/**
 * A copied byte root's acceptance, exactly what `acceptCanonicalBytes` answered for the original value:
 * the same issues for a missing or malformed root, and the parse of the owned copy otherwise.
 */
export const parseCopiedBytes = (root: CopiedBytes | undefined): ValueAcceptance<CanonicalValue> => {
  const copied = root === undefined ? copyByteInput(undefined, BOUNDARY_LIMITS.canonicalBytes) : root.copied;
  return copied.ok ? parseOwnedBytes(copied.value, true) : copied;
};

/**
 * A non-Proxy array's own `length`, read once from its own descriptor (design 02 §1). No host code can run
 * between this read and the element reads that follow it, so the loop needs no second look.
 */
const lengthOf = (list: readonly unknown[]): number => descriptorValue(PrimordialGetOwnPropertyDescriptor(list, "length") as PropertyDescriptor) as number;

/**
 * A caller or approver list (owner choice 01): not a Proxy, an array, then every own index below its own
 * `length` in order. The prototype is never consulted, so a hole is refused even when a prototype would
 * answer for it, and a Proxy prototype of a dense array is never touched.
 */
const listOf = (state: Reading, value: unknown, path: string): readonly string[] | null => {
  if (isHolder(value) && isProxyValue(value)) {
    fault(state, path, "a Proxy");
    return null;
  }
  if (!PrimordialArrayIsArray(value)) {
    fault(state, path, "not a list of strings");
    return null;
  }
  const list = value as readonly unknown[];
  const length = lengthOf(list);
  const out: string[] = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = PrimordialGetOwnPropertyDescriptor(list, `${index}`);
    if (descriptor === undefined) {
      fault(state, `${path}[${index}]`, "a list with a hole");
      return null;
    }
    if (!isDataDescriptor(descriptor)) {
      fault(state, `${path}[${index}]`, "an accessor");
      return null;
    }
    const element = descriptorValue(descriptor);
    if (typeof element !== "string") {
      fault(state, path, "not a list of strings");
      return null;
    }
    appendOwn(out, element);
  }
  return PrimordialObjectFreeze(out);
};

/** An optional power list: absent is `undefined`; present (an own `undefined` included) must be a list. */
const optionalList = (state: Reading, holder: object | null, key: string, root: string): readonly string[] | undefined => {
  lookup(state, holder, key, root);
  if (state.shape !== null || !state.present) return undefined;
  const list = listOf(state, state.value, `${root}.${key}`);
  return list === null ? undefined : list;
};

/** A caller's members, in declared order, each read and then type-checked (owner choice 01). */
interface ActorFields {
  readonly holder: object | null;
  readonly namespace: string;
  readonly scopes: readonly string[];
  readonly controlScopes: readonly string[] | undefined;
  readonly cancelScopes: readonly string[] | undefined;
}

const actorFields = (state: Reading, value: unknown, root: string): ActorFields | null => {
  const holder = holderOf(state, value, root);
  if (state.shape !== null) return null;
  lookup(state, holder, "namespace", root);
  if (state.shape !== null) return null;
  const namespace = state.value;
  if (typeof namespace !== "string") {
    fault(state, `${root}.namespace`, "not a string");
    return null;
  }
  lookup(state, holder, "scopes", root);
  if (state.shape !== null) return null;
  const scopes = listOf(state, state.value, `${root}.scopes`);
  if (scopes === null) return null;
  const controlScopes = optionalList(state, holder, "controlScopes", root);
  if (state.shape !== null) return null;
  const cancelScopes = optionalList(state, holder, "cancelScopes", root);
  if (state.shape !== null) return null;
  return { holder, namespace, scopes, controlScopes, cancelScopes };
};

const callerOf = (state: Reading, value: unknown): CopiedCaller | null => {
  const fields = actorFields(state, value, "caller");
  if (fields === null) return null;
  return PrimordialObjectFreeze({
    namespace: fields.namespace,
    scopes: fields.scopes,
    controlScopes: fields.controlScopes,
    cancelScopes: fields.cancelScopes,
  }) as CopiedCaller;
};

/** An approver: the caller's members, then `approveScopes`. */
const approverOf = (state: Reading, value: unknown): CopiedApprover | null => {
  const fields = actorFields(state, value, "approver");
  if (fields === null) return null;
  const approveScopes = optionalList(state, fields.holder, "approveScopes", "approver");
  if (state.shape !== null) return null;
  return PrimordialObjectFreeze({
    namespace: fields.namespace,
    scopes: fields.scopes,
    controlScopes: fields.controlScopes,
    cancelScopes: fields.cancelScopes,
    approveScopes,
  }) as CopiedApprover;
};

/** A positional Execution ID: itself when it is a string, `""` (naming no Execution) otherwise. */
const targetOf = (value: unknown): string => (typeof value === "string" ? value : "");

/** One scalar member. */
const scalarMember = (state: Reading, holder: object | null, key: string, holderPath: string): unknown => {
  lookup(state, holder, key, holderPath);
  return scalar(state.value);
};

/** One byte-root member. */
const bytesMember = (state: Reading, holder: object | null, key: string, holderPath: string): CopiedBytes | undefined => {
  lookup(state, holder, key, holderPath);
  return state.shape === null ? bytesOf(state.value) : undefined;
};

/** `InputContent` members of a holder, in declared order. */
const contentOf = (state: Reading, holder: object | null, holderPath: string): CopiedInputContent | null => {
  const kind = scalarMember(state, holder, "kind", holderPath);
  if (state.shape !== null) return null;
  const payload = bytesMember(state, holder, "payload", holderPath);
  if (state.shape !== null) return null;
  const subscriptionClass = scalarMember(state, holder, "subscriptionClass", holderPath);
  if (state.shape !== null) return null;
  return PrimordialObjectFreeze({ kind, payload, subscriptionClass }) as CopiedInputContent;
};

/** A nested record position: a Proxy is refused before the gate; a value the gate rejects is `null`. */
const nestedHolder = (state: Reading, value: unknown, path: string, arrays: boolean): object | null => {
  if (isHolder(value) && isProxyValue(value)) {
    fault(state, path, "a Proxy");
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  if (!arrays && PrimordialArrayIsArray(value)) return null;
  return value;
};

/** A top-level request holder: an object or a function, else every member is absent. */
const requestHolder = (state: Reading, value: unknown, path: string): object | null => holderOf(state, value, path);

// -- One copier per entry -------------------------------------------------------------------------------------

export type HostInputCopy<T> = (T & { readonly ok: true }) | HostInputRefusal;

/** `visibleExecutions` and `submitOutcome`: the caller alone (the Outcome envelope keeps its own rules). */
export const copyCallerEntry = (caller: AuthenticatedCaller): HostInputCopy<{ readonly actor: CopiedCaller }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  return PrimordialObjectFreeze({ ok: true as const, actor });
};

/** `redeliver`, `inspect`, `cancelExecution` and `inspectEffects`: a caller and a positional Execution ID. */
export const copyTargetEntry = (caller: AuthenticatedCaller, executionId: string): HostInputCopy<{ readonly actor: CopiedCaller; readonly target: string }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  return PrimordialObjectFreeze({ ok: true as const, actor, target: targetOf(executionId) });
};

export const copyCreateEntry = (caller: AuthenticatedCaller, request: CreateExecutionRequest): HostInputCopy<{ readonly actor: CopiedCaller; readonly given: CopiedCreateRequest }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  const holder = requestHolder(state, request, "request");
  if (state.shape !== null) return refusalOf(state);
  const creationKey = scalarMember(state, holder, "creationKey", "request");
  if (state.shape !== null) return refusalOf(state);
  const scope = scalarMember(state, holder, "scope", "request");
  if (state.shape !== null) return refusalOf(state);
  const definitionRevision = scalarMember(state, holder, "definitionRevision", "request");
  if (state.shape !== null) return refusalOf(state);
  const runtimeContractRevision = scalarMember(state, holder, "runtimeContractRevision", "request");
  if (state.shape !== null) return refusalOf(state);
  const progressCodec = scalarMember(state, holder, "progressCodec", "request");
  if (state.shape !== null) return refusalOf(state);
  const authorityContext = bytesMember(state, holder, "authorityContext", "request");
  if (state.shape !== null) return refusalOf(state);
  lookup(state, holder, "initialInput", "request");
  if (state.shape !== null) return refusalOf(state);
  const initialHolder = nestedHolder(state, state.value, "request.initialInput", true);
  if (state.shape !== null) return refusalOf(state);
  const initialInput = initialHolder === null ? null : contentOf(state, initialHolder, "request.initialInput");
  if (state.shape !== null) return refusalOf(state);
  const executionDeadline = scalarMember(state, holder, "executionDeadline", "request");
  if (state.shape !== null) return refusalOf(state);
  const given = PrimordialObjectFreeze({
    creationKey,
    scope,
    definitionRevision,
    runtimeContractRevision,
    progressCodec,
    authorityContext,
    initialInput,
    executionDeadline,
  }) as CopiedCreateRequest;
  return PrimordialObjectFreeze({ ok: true as const, actor, given });
};

export const copyInputEntry = (caller: AuthenticatedCaller, request: SubmitInputRequest): HostInputCopy<{ readonly actor: CopiedCaller; readonly given: CopiedInputRequest }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  const holder = requestHolder(state, request, "request");
  if (state.shape !== null) return refusalOf(state);
  const destination = scalarMember(state, holder, "destination", "request");
  if (state.shape !== null) return refusalOf(state);
  const requestKey = scalarMember(state, holder, "requestKey", "request");
  if (state.shape !== null) return refusalOf(state);
  const content = contentOf(state, holder, "request");
  if (content === null) return refusalOf(state);
  const given = PrimordialObjectFreeze({
    destination,
    requestKey,
    kind: content.kind,
    payload: content.payload,
    subscriptionClass: content.subscriptionClass,
  }) as CopiedInputRequest;
  return PrimordialObjectFreeze({ ok: true as const, actor, given });
};

export const copyDispatchEntry = (
  caller: AuthenticatedCaller,
  executionId: string,
  options: DispatchOptions,
): HostInputCopy<{ readonly actor: CopiedCaller; readonly target: string; readonly given: CopiedDispatchOptions }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  // The options gate is unchanged: a non-null object (arrays included); anything else owns no bound.
  const holder = holderOf(state, options, "options");
  if (state.shape !== null) return refusalOf(state);
  const bound = typeof options === "object" ? scalarMember(state, holder, "bound", "options") : undefined;
  if (state.shape !== null) return refusalOf(state);
  return PrimordialObjectFreeze({ ok: true as const, actor, target: targetOf(executionId), given: PrimordialObjectFreeze({ bound }) as CopiedDispatchOptions });
};

const attemptOf = (state: Reading, holder: object | null, root: string): { readonly activationId: unknown; readonly writerEpoch: unknown } | null => {
  const activationId = scalarMember(state, holder, "activationId", root);
  if (state.shape !== null) return null;
  const writerEpoch = scalarMember(state, holder, "writerEpoch", root);
  if (state.shape !== null) return null;
  return PrimordialObjectFreeze({ activationId, writerEpoch });
};

export const copyTakeoverEntry = (
  caller: AuthenticatedCaller,
  executionId: string,
  request: TakeoverRequest,
): HostInputCopy<{ readonly actor: CopiedCaller; readonly target: string; readonly given: CopiedAttemptRequest }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  const holder = requestHolder(state, request, "request");
  if (state.shape !== null) return refusalOf(state);
  const attempt = attemptOf(state, holder, "request");
  if (attempt === null) return refusalOf(state);
  const given = PrimordialObjectFreeze({ activationId: attempt.activationId, writerEpoch: attempt.writerEpoch }) as CopiedAttemptRequest;
  return PrimordialObjectFreeze({ ok: true as const, actor, target: targetOf(executionId), given });
};

export const copyFailureEntry = (
  caller: AuthenticatedCaller,
  executionId: string,
  report: ProtocolFailureReport,
): HostInputCopy<{ readonly actor: CopiedCaller; readonly target: string; readonly given: CopiedFailureReport }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  const holder = requestHolder(state, report, "report");
  if (state.shape !== null) return refusalOf(state);
  const attempt = attemptOf(state, holder, "report");
  if (attempt === null) return refusalOf(state);
  const diagnostic = scalarMember(state, holder, "diagnostic", "report");
  if (state.shape !== null) return refusalOf(state);
  const given = PrimordialObjectFreeze({ activationId: attempt.activationId, writerEpoch: attempt.writerEpoch, diagnostic }) as CopiedFailureReport;
  return PrimordialObjectFreeze({ ok: true as const, actor, target: targetOf(executionId), given });
};

export const copyRecoveryEntry = (
  caller: AuthenticatedCaller,
  executionId: string,
  request: RecoveryRequest,
): HostInputCopy<{ readonly actor: CopiedCaller; readonly target: string; readonly given: CopiedRecoveryRequest }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  const holder = requestHolder(state, request, "request");
  if (state.shape !== null) return refusalOf(state);
  const activationId = scalarMember(state, holder, "activationId", "request");
  if (state.shape !== null) return refusalOf(state);
  lookup(state, holder, "available", "request");
  if (state.shape !== null) return refusalOf(state);
  const availableHolder = nestedHolder(state, state.value, "request.available", false);
  if (state.shape !== null) return refusalOf(state);
  let available: CopiedAvailability | null = null;
  if (availableHolder !== null) {
    const definitionRevisions = bytesMember(state, availableHolder, "definitionRevisions", "request.available");
    if (state.shape !== null) return refusalOf(state);
    const runtimeContractRevisions = bytesMember(state, availableHolder, "runtimeContractRevisions", "request.available");
    if (state.shape !== null) return refusalOf(state);
    const progressCodecs = bytesMember(state, availableHolder, "progressCodecs", "request.available");
    if (state.shape !== null) return refusalOf(state);
    available = PrimordialObjectFreeze({ definitionRevisions, runtimeContractRevisions, progressCodecs }) as CopiedAvailability;
  }
  const given = PrimordialObjectFreeze({ activationId, available }) as CopiedRecoveryRequest;
  return PrimordialObjectFreeze({ ok: true as const, actor, target: targetOf(executionId), given });
};

export const copyTimerEntry = (key: TimerKey): HostInputCopy<{ readonly given: CopiedTimerKey }> => {
  const state = reading();
  const holder = requestHolder(state, key, "key");
  if (state.shape !== null) return refusalOf(state);
  const executionId = scalarMember(state, holder, "executionId", "key");
  if (state.shape !== null) return refusalOf(state);
  const kind = scalarMember(state, holder, "kind", "key");
  if (state.shape !== null) return refusalOf(state);
  const generation = scalarMember(state, holder, "generation", "key");
  if (state.shape !== null) return refusalOf(state);
  return PrimordialObjectFreeze({ ok: true as const, given: PrimordialObjectFreeze({ executionId, kind, generation }) as CopiedTimerKey });
};

const effectKeyOf = (state: Reading, value: unknown, root: string): CopiedEffectKey | null => {
  const holder = requestHolder(state, value, root);
  if (state.shape !== null) return null;
  const executionId = scalarMember(state, holder, "executionId", root);
  if (state.shape !== null) return null;
  const effectId = scalarMember(state, holder, "effectId", root);
  if (state.shape !== null) return null;
  return PrimordialObjectFreeze({ executionId, effectId }) as CopiedEffectKey;
};

/** `attemptEffect`'s key. The dispatch owner is a Kernel capability, compared by identity, and not copied. */
export const copyAttemptEntry = (key: EffectKey): HostInputCopy<{ readonly given: CopiedEffectKey }> => {
  const state = reading();
  const given = effectKeyOf(state, key, "key");
  if (given === null) return refusalOf(state);
  return PrimordialObjectFreeze({ ok: true as const, given });
};

export const copyWithdrawEntry = (caller: AuthenticatedCaller, key: unknown): HostInputCopy<{ readonly actor: CopiedCaller; readonly given: CopiedEffectKey }> => {
  const state = reading();
  const actor = callerOf(state, caller);
  if (actor === null) return refusalOf(state);
  const given = effectKeyOf(state, key, "key");
  if (given === null) return refusalOf(state);
  return PrimordialObjectFreeze({ ok: true as const, actor, given });
};

export const copyConsentEntry = (approver: Approver, request: unknown): HostInputCopy<{ readonly actor: CopiedApprover; readonly given: CopiedConsentRequest }> => {
  const state = reading();
  const actor = approverOf(state, approver);
  if (actor === null) return refusalOf(state);
  const holder = requestHolder(state, request, "request");
  if (state.shape !== null) return refusalOf(state);
  const executionId = scalarMember(state, holder, "executionId", "request");
  if (state.shape !== null) return refusalOf(state);
  const effectId = scalarMember(state, holder, "effectId", "request");
  if (state.shape !== null) return refusalOf(state);
  const contract = scalarMember(state, holder, "contract", "request");
  if (state.shape !== null) return refusalOf(state);
  const decision = scalarMember(state, holder, "decision", "request");
  if (state.shape !== null) return refusalOf(state);
  return PrimordialObjectFreeze({ ok: true as const, actor, given: PrimordialObjectFreeze({ executionId, effectId, contract, decision }) as CopiedConsentRequest });
};

/** `removePolicyRule`'s scalars, copied at an explicit site. A scalar copy never refuses. */
export const copyRuleKeyEntry = (scope: string, ruleId: string): CopiedRuleKey => PrimordialObjectFreeze({ scope: scalar(scope), ruleId: scalar(ruleId) }) as CopiedRuleKey;

/** `inspectPolicy`'s scalar, copied at an explicit site. */
export const copyPolicyScopeEntry = (scope: string): CopiedPolicyScope => PrimordialObjectFreeze({ scope: scalar(scope) }) as CopiedPolicyScope;

// -- The policy-rule snapshot (design 01 §8.11) ---------------------------------------------------------------

const isRuleMember = (key: string): boolean => {
  let found = false;
  for (let index = 0; index < RULE_MEMBERS.length; index += 1) {
    if (readAt(RULE_MEMBERS, index) === key) found = true;
  }
  return found;
};

/** A snapshot refusal, in `readPolicyRule`'s codes. */
export interface RuleCopyRefusal {
  readonly ok: false;
  readonly code: "unsupported_form" | "accessor_member" | "unknown_member";
  readonly path: string;
}

const ruleRefusal = (code: RuleCopyRefusal["code"], path: string): RuleCopyRefusal => PrimordialObjectFreeze({ ok: false as const, code, path });

/** The snapshot refusal for a failed member lookup: a Proxy prototype at `""`, anything else at the member. */
const ruleFault = (state: Reading, name: string): RuleCopyRefusal =>
  state.shape === "has a Proxy prototype" ? ruleRefusal("unsupported_form", "") : state.shape === "an accessor" ? ruleRefusal("accessor_member", name) : ruleRefusal("unsupported_form", name);

/**
 * The rule's own keys and the one descriptor the own-key pass queried for each, in own-key order (design 02
 * §1). The declared pass reads a member from here, so no own member is asked twice.
 */
interface OwnCapture {
  readonly keys: readonly string[];
  readonly descriptors: readonly (PropertyDescriptor | undefined)[];
}

/**
 * One declared rule member, from the capture when the rule owns it. A member that is not among the own keys
 * was settled absent on the holder by `Reflect.ownKeys`, so the walk starts at the holder's prototype: `null`
 * or a load-time root means absent, a Proxy is refused at `rule` before it is asked anything, and any other
 * prototype is asked once, as `lookup` asks it.
 */
const capturedMember = (state: Reading, holder: object, captured: OwnCapture, name: string): void => {
  state.present = false;
  state.value = undefined;
  for (let index = 0; index < captured.keys.length; index += 1) {
    if (readAt(captured.keys, index) !== name) continue;
    const descriptor = readAt(captured.descriptors, index);
    if (descriptor === undefined) break;
    if (!isDataDescriptor(descriptor)) fault(state, `rule.${name}`, "an accessor");
    else {
      state.present = true;
      state.value = descriptorValue(descriptor);
    }
    return;
  }
  const next = PrimordialGetPrototypeOf(holder) as object | null;
  if (next === null || isRoot(next)) return;
  if (isProxyValue(next)) {
    fault(state, "rule", "has a Proxy prototype");
    return;
  }
  walk(state, next, false, name, "rule");
};

/** One scalar rule member, presence kept. */
const ruleMember = (state: Reading, holder: object, captured: OwnCapture, name: string): CopiedRuleMember | null => {
  capturedMember(state, holder, captured, name);
  if (state.shape !== null) return null;
  return PrimordialObjectFreeze({ present: state.present, value: scalar(state.value) });
};

/** A rule list: the frozen element copies of a non-Proxy array with own data elements, else `null`. */
const ruleListOf = (value: unknown): readonly unknown[] | null => {
  if (!isHolder(value) || isProxyValue(value) || !PrimordialArrayIsArray(value)) return null;
  const list = value as readonly unknown[];
  const length = lengthOf(list);
  const out: unknown[] = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = PrimordialGetOwnPropertyDescriptor(list, `${index}`);
    if (descriptor === undefined || !isDataDescriptor(descriptor)) return null;
    appendOwn(out, scalar(descriptorValue(descriptor)));
  }
  return PrimordialObjectFreeze(out);
};

/** One list rule member, presence kept; any shape but a dense own-data array is "not a list". */
const ruleList = (state: Reading, holder: object, captured: OwnCapture, name: string): CopiedRuleList | null => {
  capturedMember(state, holder, captured, name);
  if (state.shape !== null) return null;
  return PrimordialObjectFreeze({ present: state.present, value: ruleListOf(state.value) });
};

/**
 * The facade's one snapshot of a policy rule: today's form check and own-key walk, which keeps the one
 * descriptor it queries per own key, then each declared member in declaration order, with presence kept: an
 * own member from that capture, an absent one by walking the prototypes (design 02 §1). An inherited declared
 * member is `unsupported_form` at the member. A Proxy prototype is `unsupported_form` at `""` only when the
 * walk for a declared member the rule does not own, optional ones included, reaches it; a rule owning all
 * eight members is read whatever its prototype. Lists are captured as element copies or as "not a list";
 * `readPolicyRule` then answers every content code at its existing point.
 * A throw while snapshotting is `unsupported_form` at `""`, as the reader's contained failure was.
 */
export const copyRuleEntry = (rule: unknown): RuleCopyRefusal | { readonly ok: true; readonly given: CopiedPolicyRule } => {
  try {
    if (rule === null || typeof rule !== "object" || isProxyValue(rule) || PrimordialArrayIsArray(rule)) return ruleRefusal("unsupported_form", "");
    const holder: object = rule;
    const keys = PrimordialReflectOwnKeys(holder);
    const ownKeys: string[] = [];
    const ownDescriptors: (PropertyDescriptor | undefined)[] = [];
    for (let index = 0; index < keys.length; index += 1) {
      const key = readAt(keys, index);
      if (typeof key !== "string") return ruleRefusal("unsupported_form", "");
      const descriptor = PrimordialGetOwnPropertyDescriptor(holder, key);
      if (descriptor !== undefined && !isDataDescriptor(descriptor)) return ruleRefusal("accessor_member", key);
      if (!isRuleMember(key)) return ruleRefusal("unknown_member", key);
      appendOwn(ownKeys, key);
      appendOwn(ownDescriptors, descriptor);
    }
    const captured: OwnCapture = PrimordialObjectFreeze({ keys: PrimordialObjectFreeze(ownKeys), descriptors: PrimordialObjectFreeze(ownDescriptors) });
    const state = reading();
    const ruleId = ruleMember(state, holder, captured, "ruleId");
    if (ruleId === null) return ruleFault(state, "ruleId");
    const contract = ruleMember(state, holder, captured, "contract");
    if (contract === null) return ruleFault(state, "contract");
    const scope = ruleMember(state, holder, captured, "scope");
    if (scope === null) return ruleFault(state, "scope");
    const kind = ruleMember(state, holder, captured, "kind");
    if (kind === null) return ruleFault(state, "kind");
    const operation = ruleMember(state, holder, captured, "operation");
    if (operation === null) return ruleFault(state, "operation");
    const accounts = ruleList(state, holder, captured, "accounts");
    if (accounts === null) return ruleFault(state, "accounts");
    const revisions = ruleList(state, holder, captured, "revisions");
    if (revisions === null) return ruleFault(state, "revisions");
    const consent = ruleMember(state, holder, captured, "consent");
    if (consent === null) return ruleFault(state, "consent");
    const given = PrimordialObjectFreeze({ ruleId, contract, scope, kind, operation, accounts, revisions, consent }) as CopiedPolicyRule;
    return PrimordialObjectFreeze({ ok: true as const, given });
  } catch {
    return ruleRefusal("unsupported_form", "");
  }
};

// -- The copy schema (design 02 §3) -------------------------------------------------------------------------

/** What a copier reads at a member of a caller or approver. */
export interface ActorMemberSchema {
  readonly name: string;
  readonly kind: "text" | "list" | "optional list";
}

/**
 * What a copier reads at a member of a request, key, report or options holder: a scalar, a byte root, or a
 * nested record whose gate is a non-null object (`object`, arrays included) or a non-null non-array object
 * (`plain object`); a value the gate rejects copies as `null`.
 */
export type RecordMemberSchema =
  | { readonly name: string; readonly kind: "scalar" | "bytes" }
  | { readonly name: string; readonly kind: "record"; readonly gate: "object" | "plain object"; readonly members: readonly RecordMemberSchema[] };

/** What a policy-rule snapshot reads at a member. */
export interface RuleMemberSchema {
  readonly name: string;
  readonly kind: "scalar" | "list";
}

/**
 * One copier parameter, in argument order, under the key its copy is returned at. A holder's gate is
 * `holder` (an object or a function, whose members are read) or `object` (a non-null object, arrays
 * included; a function owns no member). A `scalar` parameter is copied as a marker and never refused.
 */
export type ParameterSchema =
  | { readonly name: string; readonly kind: "actor"; readonly members: readonly ActorMemberSchema[] }
  | { readonly name: string; readonly kind: "target" }
  | { readonly name: string; readonly kind: "record"; readonly gate: "holder" | "object"; readonly members: readonly RecordMemberSchema[] }
  | { readonly name: string; readonly kind: "rule"; readonly members: readonly RuleMemberSchema[] }
  | { readonly name: string; readonly kind: "scalar" };

const freezeList = <T>(items: T[]): readonly T[] => PrimordialObjectFreeze(items);
/** `head` with `tail` appended, through `appendOwn`. */
const appended = <T>(head: T[], tail: readonly T[]): T[] => {
  for (let index = 0; index < tail.length; index += 1) appendOwn(head, readAt(tail, index) as T);
  return head;
};
const actorMember = (name: string, kind: ActorMemberSchema["kind"]): ActorMemberSchema => PrimordialObjectFreeze({ name, kind });
const field = (name: string, kind: "scalar" | "bytes"): RecordMemberSchema => PrimordialObjectFreeze({ name, kind });
const nested = (name: string, gate: "object" | "plain object", members: RecordMemberSchema[]): RecordMemberSchema =>
  PrimordialObjectFreeze({ name, kind: "record" as const, gate, members: freezeList(members) });
const callerMembers = (): ActorMemberSchema[] => [actorMember("namespace", "text"), actorMember("scopes", "list"), actorMember("controlScopes", "optional list"), actorMember("cancelScopes", "optional list")];
const CALLER_MEMBERS = freezeList(callerMembers());
const APPROVER_MEMBERS = freezeList(appended(callerMembers(), [actorMember("approveScopes", "optional list")]));
const contentMembers = (): RecordMemberSchema[] => [field("kind", "scalar"), field("payload", "bytes"), field("subscriptionClass", "scalar")];
const actorParameter = (name: "caller" | "approver"): ParameterSchema =>
  PrimordialObjectFreeze({ name, kind: "actor" as const, members: name === "caller" ? CALLER_MEMBERS : APPROVER_MEMBERS });
const targetParameter: ParameterSchema = PrimordialObjectFreeze({ name: "executionId", kind: "target" as const });
const recordParameter = (name: string, gate: "holder" | "object", members: RecordMemberSchema[]): ParameterSchema =>
  PrimordialObjectFreeze({ name, kind: "record" as const, gate, members: freezeList(members) });
const ruleMemberSchema = (name: string, kind: RuleMemberSchema["kind"]): RuleMemberSchema => PrimordialObjectFreeze({ name, kind });
const scalarParameter = (name: string): ParameterSchema => PrimordialObjectFreeze({ name, kind: "scalar" as const });
const attemptMembers = (): RecordMemberSchema[] => [field("activationId", "scalar"), field("writerEpoch", "scalar")];
const keyMembers = (): RecordMemberSchema[] => [field("executionId", "scalar"), field("effectId", "scalar")];

/**
 * Each copier's parameters and what it reads at every position, nested ones included (design 02 §3). The
 * copiers above are written out by hand; `host-input-schema.test.ts` binds this table to them for the full
 * plain input: the copy has exactly this member tree, at every depth, with each leaf's kind (scalar, list,
 * byte root or nested record), and every declared position is refused at its path. A member added to a
 * copier fails the first check until it is declared here, and the test then generates its cases. The
 * binding does not compare optional against required actor lists, a record's gate or member order.
 */
export const COPY_SCHEMAS: Readonly<Record<string, readonly ParameterSchema[]>> = PrimordialObjectFreeze({
  copyCallerEntry: freezeList([actorParameter("caller")]),
  copyTargetEntry: freezeList([actorParameter("caller"), targetParameter]),
  copyCreateEntry: freezeList([
    actorParameter("caller"),
    recordParameter("request", "holder", [
      field("creationKey", "scalar"),
      field("scope", "scalar"),
      field("definitionRevision", "scalar"),
      field("runtimeContractRevision", "scalar"),
      field("progressCodec", "scalar"),
      field("authorityContext", "bytes"),
      nested("initialInput", "object", contentMembers()),
      field("executionDeadline", "scalar"),
    ]),
  ]),
  copyInputEntry: freezeList([actorParameter("caller"), recordParameter("request", "holder", appended([field("destination", "scalar"), field("requestKey", "scalar")], contentMembers()))]),
  copyDispatchEntry: freezeList([actorParameter("caller"), targetParameter, recordParameter("options", "object", [field("bound", "scalar")])]),
  copyTakeoverEntry: freezeList([actorParameter("caller"), targetParameter, recordParameter("request", "holder", attemptMembers())]),
  copyFailureEntry: freezeList([actorParameter("caller"), targetParameter, recordParameter("report", "holder", appended(attemptMembers(), [field("diagnostic", "scalar")]))]),
  copyRecoveryEntry: freezeList([
    actorParameter("caller"),
    targetParameter,
    recordParameter("request", "holder", [
      field("activationId", "scalar"),
      nested("available", "plain object", [field("definitionRevisions", "bytes"), field("runtimeContractRevisions", "bytes"), field("progressCodecs", "bytes")]),
    ]),
  ]),
  copyTimerEntry: freezeList([recordParameter("key", "holder", [field("executionId", "scalar"), field("kind", "scalar"), field("generation", "scalar")])]),
  copyAttemptEntry: freezeList([recordParameter("key", "holder", keyMembers())]),
  copyWithdrawEntry: freezeList([actorParameter("caller"), recordParameter("key", "holder", keyMembers())]),
  copyConsentEntry: freezeList([actorParameter("approver"), recordParameter("request", "holder", appended(keyMembers(), [field("contract", "scalar"), field("decision", "scalar")]))]),
  copyRuleEntry: freezeList([
    PrimordialObjectFreeze({
      name: "rule",
      kind: "rule" as const,
      members: freezeList([
        ruleMemberSchema("ruleId", "scalar"),
        ruleMemberSchema("contract", "scalar"),
        ruleMemberSchema("scope", "scalar"),
        ruleMemberSchema("kind", "scalar"),
        ruleMemberSchema("operation", "scalar"),
        ruleMemberSchema("accounts", "list"),
        ruleMemberSchema("revisions", "list"),
        ruleMemberSchema("consent", "scalar"),
      ]),
    }),
  ]),
  copyRuleKeyEntry: freezeList([scalarParameter("scope"), scalarParameter("ruleId")]),
  copyPolicyScopeEntry: freezeList([scalarParameter("scope")]),
});

// -- Reach ----------------------------------------------------------------------------------------------------

/** Whether a copied caller's `scopes` reach `scope`: the shared full scan (K11-R1-ID-01). */
export const reachesScope = (caller: CopiedCaller, scope: string): boolean => scanScopes(caller.scopes, scope);
