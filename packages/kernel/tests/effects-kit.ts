/**
 * K2.1 Effect-mode fixtures: a coordinator from the internal test factory with a recording adapter, and
 * builders for core envelopes whose value roots are canonical bytes.
 *
 * K2.2b: the test admission is gone. The kit admits through production admission instead: by default it
 * adds one allow rule, `allow-report` (`publish_report` in `tenant-a`), and claims dispatch once. `effects`
 * binds that owner, so a K2.1 test that admitted everything keeps calling `attemptEffect(key)`; `facade`
 * is the factory's own facade, and `owner` the claimed owner. A test that withheld adds no rule.
 *
 * K2.2a: the factory requires an operation-contract port. The kit installs a real catalog
 * (`@arrokothi/operation-contract`) declaring the one operation K2.1's tests use, `publish_report`
 * revision `2`, as any JSON object; a test may pass its own port instead. Every port call is counted.
 *
 * The fakes only record what they were handed and do what the test tells them; none decides what the
 * Kernel should have done.
 */

import assert from "node:assert/strict";

import type { AuthenticatedCaller, ExecutionCoordinator, KernelClock, OutcomeEnvelope, SubmissionGrant } from "../src/index.ts";
import { POLICY_CONTRACT } from "../src/admission.ts";
import {
  createTestEffectCoordinator,
  type ActionAdapter,
  type ActionReport,
  type ActionRequest,
  type DispatchOwner,
  type EffectAttemptAnswer,
  type EffectKey,
  type EffectTestFacade,
  type EffectsView,
} from "../src/effect-mode.ts";
import { captureCanonicalBytes } from "../../sdk/src/internal/value-capture.ts";
import { createOperationCatalog, type OperationCatalog } from "@arrokothi/operation-contract";
import type { OperationCheckAnswer, OperationCheckRequest, OperationContractPort } from "../src/effect-mode.ts";
import { accepted, caller, recordingDriver, submissionFor, type RecordingDriver } from "./harness.ts";

/** Canonical bytes of a test value; fails loudly for a value the wrapper refuses. */
export const bytes = (value: unknown): Uint8Array => {
  const captured = captureCanonicalBytes(value);
  if (!captured.ok) assert.fail(`not a boundary value: ${captured.issues[0]?.code}`);
  return captured.value;
};

/** Visibility, control and cancel power over `tenant-a`. */
export const author: AuthenticatedCaller = { ...caller("app-a"), cancelScopes: ["tenant-a"] };

export interface Spies {
  /** K2.2a: every request the operation-contract port was asked about. */
  readonly checked: OperationCheckRequest[];
  /** Every request handed to the adapter, with its capability. */
  readonly invoked: ActionRequest[];
  readonly reports: ActionReport[];
}

/** K2.2b: the factory's facade with `attemptEffect` bound to the kit's dispatch owner. */
export type BoundEffects = Omit<EffectTestFacade, "attemptEffect"> & { attemptEffect(key: EffectKey): EffectAttemptAnswer };

export interface EffectKernel {
  readonly kernel: ExecutionCoordinator;
  /** K2.2b: the facade with `attemptEffect` bound to `owner`. */
  readonly effects: BoundEffects;
  /** K2.2b: the factory's own facade. */
  readonly facade: EffectTestFacade;
  /** K2.2b: the owner the kit claimed (epoch 1), or `null` when the test claims none. */
  readonly owner: DispatchOwner | null;
  readonly driver: RecordingDriver;
  readonly spies: Spies;
  /** K2.2a: the catalog the kit's port consults (unless a test's `check` answers instead). */
  readonly catalog: OperationCatalog;
  /** K2.2a: the port object installed in the coordinator. */
  readonly contracts: OperationContractPort;
  /** K2.2b: the adapter object installed in the coordinator. */
  readonly adapter: ActionAdapter;
}

/** K2.2a: the operation the K2.1 tests propose, its revision and its schema (any JSON object). */
export const KIT_OPERATION = "publish_report";
export const KIT_REVISION = "2";
export const KIT_SCHEMA = '{"type":"object"}';

/** The contract of the kit's declared revision, as its catalog answers it. */
export const kitContract = (env: EffectKernel): string => {
  const declared = env.catalog.inspect(KIT_OPERATION, KIT_REVISION);
  if (declared === null) assert.fail("the kit's revision is not declared");
  return declared.contract;
};

/** A catalog declaring the kit's operation. */
export function kitCatalog(): OperationCatalog {
  const catalog = createOperationCatalog();
  const declared = catalog.declare(KIT_OPERATION, KIT_REVISION, new TextEncoder().encode(KIT_SCHEMA));
  if (!declared.ok) assert.fail(`the kit's schema was refused: ${declared.issues[0]}`);
  return catalog;
}

/** K2.2b: one policy rule under the binding's contract, in `tenant-a` unless `extra` says otherwise. */
export const rule = (ruleId: string, kind: "allow" | "deny" | "attenuate", operation = KIT_OPERATION, extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  ruleId,
  contract: POLICY_CONTRACT,
  scope: "tenant-a",
  kind,
  operation,
  ...extra,
});

/** K2.2b: the kit's default rule: `publish_report` is allowed in `tenant-a`. */
export const ALLOW_REPORT = rule("allow-report", "allow");

export interface KernelOptions {
  /** K2.2b: the rules added before the test runs; default `[ALLOW_REPORT]`. `[]` admits nothing. */
  readonly rules?: readonly Record<string, unknown>[];
  /** K2.2b: whether the kit claims dispatch; default `true`. */
  readonly claim?: boolean;
  /** What the adapter does; default: report `handedOff()` at once. */
  readonly invoke?: (request: ActionRequest, report: ActionReport, spies: Spies) => void;
  readonly effectsPerOutcome?: number;
  readonly clock?: KernelClock;
  /** K2.2a: the port's answer instead of the kit catalog's; it may call `real` for the catalog's. */
  readonly check?: (request: OperationCheckRequest, spies: Spies, real: (request: OperationCheckRequest) => OperationCheckAnswer) => unknown;
  /** K2.2a: a catalog to install instead of the kit's. */
  readonly catalog?: OperationCatalog;
}

export function effectKernel(options: KernelOptions = {}): EffectKernel {
  const driver = recordingDriver();
  const spies: Spies = { checked: [], invoked: [], reports: [] };
  const catalog = options.catalog ?? kitCatalog();
  const contracts: OperationContractPort = {
    check(request: OperationCheckRequest): OperationCheckAnswer {
      spies.checked.push(request);
      return (options.check === undefined ? catalog.check(request) : options.check(request, spies, (inner) => catalog.check(inner))) as OperationCheckAnswer;
    },
  };
  const adapter: ActionAdapter = {
    invoke(request: ActionRequest, report: ActionReport): undefined {
      spies.invoked.push(request);
      spies.reports.push(report);
      if (options.invoke === undefined) report.handedOff();
      else options.invoke(request, report, spies);
      return undefined;
    },
  };
  const configuration = options.effectsPerOutcome === undefined ? { adapter, contracts } : { adapter, contracts, effectsPerOutcome: options.effectsPerOutcome };
  const made = createTestEffectCoordinator({ driver, clock: options.clock ?? { now: () => 0 } }, configuration);
  const facade = made.effects;
  for (const added of options.rules ?? [ALLOW_REPORT]) {
    const change = facade.addPolicyRule(added);
    if (!change.accepted) assert.fail(`the kit's rule was refused: ${change.code} @${change.path}`);
  }
  const owner = options.claim === false ? null : facade.claimDispatch();
  const effects: BoundEffects = { ...facade, attemptEffect: (key: EffectKey): EffectAttemptAnswer => facade.attemptEffect(owner as DispatchOwner, key) };
  return { kernel: made.coordinator, effects, facade, owner, driver, spies, catalog, contracts, adapter };
}

export interface Open {
  readonly executionId: string;
  readonly activationId: string;
  readonly writerEpoch: number;
  readonly baseProgressRevision: number;
  readonly grant: SubmissionGrant;
}

/** Creates one Execution and dispatches its first exchange. */
export function openExchange(env: EffectKernel, creationKey = "report-17", who: AuthenticatedCaller = author): Open {
  const created = accepted(
    env.kernel.createExecution(who, {
      creationKey,
      scope: who.scopes[0] ?? "tenant-a",
      definitionRevision: "weekly-report@3",
      runtimeContractRevision: "runtime-contract@1",
      progressCodec: "inline-json@1",
      authorityContext: bytes({ tenant: "a" }),
      initialInput: { kind: "application.request", payload: bytes({ text: "week 37" }) },
    }),
  );
  return dispatchNext(env, created.executionId, who);
}

/** Dispatches the next exchange of a `READY` Execution. */
export function dispatchNext(env: EffectKernel, executionId: string, who: AuthenticatedCaller = author): Open {
  const dispatched = accepted(env.kernel.dispatch(who, executionId, { bound: 8 }));
  return {
    executionId,
    activationId: dispatched.activationId,
    writerEpoch: dispatched.writerEpoch,
    baseProgressRevision: dispatched.baseProgressRevision,
    grant: submissionFor(env.driver, dispatched.activationId),
  };
}

/** One operation-family Effect proposal with canonical input. */
export const effect = (proposalKey: string, overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  proposalKey,
  family: "operation",
  operation: "publish_report",
  operationRevision: "2",
  input: bytes({ reportRef: proposalKey }),
  ...overrides,
});

export interface EnvelopeParts {
  readonly progress?: unknown;
  readonly effects?: unknown;
  readonly emissions?: readonly { readonly emissionKey: string; readonly value: unknown }[];
  /** A next step; `result`/`error` are given as plain values and converted. */
  readonly next?: Record<string, unknown>;
  readonly [other: string]: unknown;
}

/** A core Outcome envelope answering `open`, value roots as bytes. */
export function envelope(open: Open, parts: EnvelopeParts = {}): OutcomeEnvelope {
  const { progress, emissions, next, ...rest } = parts;
  const step = next ?? { step: "continue" };
  const converted: Record<string, unknown> = { ...step };
  if ("result" in step) converted.result = bytes(step.result);
  if ("error" in step) converted.error = bytes(step.error);
  return {
    executionId: open.executionId,
    activationId: open.activationId,
    writerEpoch: open.writerEpoch,
    baseProgressRevision: open.baseProgressRevision,
    progress: bytes(progress ?? { phase: "draft" }),
    ...(emissions === undefined ? {} : { emissions: emissions.map((emission) => ({ emissionKey: emission.emissionKey, value: bytes(emission.value) })) }),
    next: converted,
    ...rest,
  } as unknown as OutcomeEnvelope;
}

export const submit = (env: EffectKernel, open: Open, parts: EnvelopeParts = {}, grant: SubmissionGrant = open.grant) =>
  env.kernel.submitOutcome(author, envelope(open, parts), grant);

export const effectsOf = (env: EffectKernel, executionId: string, who: AuthenticatedCaller = author): EffectsView => accepted(env.effects.inspectEffects(who, executionId));

/** The whole observable state of one Execution: its view and its Effects view. */
export const snapshot = (env: EffectKernel, executionId: string) => ({
  view: accepted(env.kernel.inspect(author, executionId)),
  effects: effectsOf(env, executionId),
  pending: env.effects.pendingEffects(),
});

/** Every content code an early refusal must not disclose (design 02 § 7). */
export const CONTENT_CODES = /duplicate_key|unknown_effect_reference|effect_family_unsupported|conflicting_selector|capacity_exhausted|terminal_step_proposes_effects|unsupported_form|missing_field|publish_report|secret-key|secret-input/;
