/**
 * HOST-INPUT-01 round 2 (design 02 §3; owner choice 05 decision 2; review 01 HI-R01-04): the first answer of
 * every entry with shaped host input, generated from its copier's schema (`COPY_SCHEMAS` in
 * `src/host-input.ts`), nested positions included. Nothing here lists positions by hand: a position added to
 * a schema is tested without editing this file, and the member-tree test fails until a member a copier
 * gains is declared in its schema.
 *
 * For each entry, at one ordinary state (E with its first exchange open, a hidden E2 in tenant-b, a claimed
 * dispatch owner), every holder, member, list and nested record of the full plain input gets each forbidden
 * shape. Each case pins the complete answer in the entry's channel, the copier's own refusal, zero getter,
 * setter, trap, clock, Driver, port and adapter calls, and the unchanged views of both Executions, the
 * pending work and both scopes' policy. Twins (the plain input, a Proxy at a scalar or byte position, an
 * all-own holder over a Proxy prototype, a dense list over one) run on fresh states and must not be copy
 * refusals. The registry's wrong-channel mutants (`mutations.json`, `host-input.wrong-channel`) each expect
 * exactly one entry's first test to fail.
 *
 * The file builds its coordinator from the test factory with fake ports, so a registry evidence copy, which
 * has no workspace install, can run it.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import type { AuthenticatedCaller, CreateExecutionRequest } from "../src/index.ts";
import { POLICY_CONTRACT } from "../src/admission.ts";
import { createTestEffectCoordinator } from "../src/effect-mode.ts";
import * as hostInput from "../src/host-input.ts";
import { COPY_SCHEMAS, type ActorMemberSchema, type ParameterSchema, type RecordMemberSchema, type RuleMemberSchema } from "../src/host-input.ts";
import { ENTRY_TABLE, type EntryRow } from "./host-input-entries.ts";
import { accepted, recordingDriver } from "./harness.ts";

// -- Counting host code ---------------------------------------------------------------------------------------

let hostCalls = 0;
const ran = (): never => {
  hostCalls++;
  throw new Error("host code ran");
};
/** A Proxy whose handler is itself a Proxy: looking up any trap counts and throws. */
const proxy = <T extends object>(target: T): T => new Proxy(target, new Proxy({}, { get: ran }));
const revoked = (): object => {
  const made = Proxy.revocable({}, {});
  made.revoke();
  return made.proxy;
};
const getter = (holder: object, key: string): object => Object.defineProperty(holder, key, { get: ran, enumerable: true, configurable: true });
const setter = (holder: object, key: string): object => Object.defineProperty(holder, key, { set: ran, enumerable: true, configurable: true });

// -- The state ------------------------------------------------------------------------------------------------

const AUTHOR: AuthenticatedCaller = { namespace: "app-a", scopes: ["tenant-a"], controlScopes: ["tenant-a"], cancelScopes: ["tenant-a"] };
const OBSERVER: AuthenticatedCaller = { namespace: "observer", scopes: ["tenant-a", "tenant-b"] };
const bytesOf = (json: string): Uint8Array => new TextEncoder().encode(json);
const creation = (creationKey: string, scope: string): CreateExecutionRequest => ({
  creationKey,
  scope,
  definitionRevision: "weekly-report@3",
  runtimeContractRevision: "runtime-contract@1",
  progressCodec: "inline-json@1",
  authorityContext: bytesOf('{"tenant":"a"}'),
  initialInput: { kind: "application.request", payload: bytesOf('{"text":"week 37"}') },
});

interface World {
  readonly kernel: ReturnType<typeof createTestEffectCoordinator>["coordinator"];
  readonly facade: ReturnType<typeof createTestEffectCoordinator>["effects"];
  readonly executionId: string;
  readonly hidden: string;
  readonly capabilities: Readonly<Record<string, unknown>>;
  /** Clock, Driver, port and adapter calls so far. */
  readonly calls: () => string;
  /** Every view the call could change. */
  readonly views: () => string;
}

function world(): World {
  const foreign = { clock: 0, checked: 0, invoked: 0 };
  const driver = recordingDriver();
  const made = createTestEffectCoordinator(
    { driver, clock: { now: () => (foreign.clock++, 0) } },
    {
      adapter: { invoke: (_request: unknown, report: { handedOff(): void }) => (foreign.invoked++, report.handedOff(), undefined) },
      contracts: { check: () => (foreign.checked++, { verdict: "conforms" }) },
    } as never,
  );
  const kernel = made.coordinator;
  const facade = made.effects;
  const executionId = accepted(kernel.createExecution(AUTHOR, creation("schema-e", "tenant-a"))).executionId;
  const hidden = accepted(kernel.createExecution({ namespace: "app-b", scopes: ["tenant-b"] }, creation("schema-e2", "tenant-b"))).executionId;
  accepted(kernel.dispatch(AUTHOR, executionId, { bound: 1 }));
  const owner = facade.claimDispatch();
  const submission = driver.submissions[0];
  assert.ok(submission !== undefined, "the first exchange was delivered");
  return {
    kernel,
    facade,
    executionId,
    hidden,
    capabilities: { submission, owner },
    calls: () => JSON.stringify([foreign, driver.seen.length, driver.submissions.length]),
    views: () =>
      JSON.stringify([
        kernel.inspect(OBSERVER, executionId),
        kernel.inspect(OBSERVER, hidden),
        kernel.visibleExecutions(OBSERVER),
        kernel.pendingTimers(),
        facade.inspectEffects(OBSERVER, executionId),
        facade.inspectEffects(OBSERVER, hidden),
        facade.pendingEffects(),
        facade.inspectPolicy("tenant-a"),
        facade.inspectPolicy("tenant-b"),
      ]),
  };
}

// -- Plain values from the schema -----------------------------------------------------------------------------

const RULE_SAMPLE: Readonly<Record<string, unknown>> = {
  ruleId: "schema-rule",
  contract: POLICY_CONTRACT,
  scope: "tenant-a",
  kind: "attenuate",
  operation: "publish_report",
  accounts: ["one"],
  revisions: ["2"],
  consent: "required",
};

const plainActor = (members: readonly ActorMemberSchema[]): Record<string, unknown> =>
  Object.fromEntries(members.map((member) => [member.name, member.kind === "text" ? "app-a" : ["tenant-a"]]));

function plainRecord(members: readonly RecordMemberSchema[]): Record<string, unknown> {
  return Object.fromEntries(
    members.map((member) => [member.name, member.kind === "record" ? plainRecord(member.members) : member.kind === "scalar" ? "plain" : bytesOf("null")]),
  );
}

const plainRule = (members: readonly RuleMemberSchema[]): Record<string, unknown> =>
  Object.fromEntries(members.map((member) => [member.name, RULE_SAMPLE[member.name] ?? (member.kind === "list" ? ["plain"] : "plain")]));

function plainParameter(parameter: ParameterSchema, w: World): unknown {
  switch (parameter.kind) {
    case "actor":
      return plainActor(parameter.members);
    case "target":
      return w.executionId;
    case "record":
      return plainRecord(parameter.members);
    case "rule":
      return plainRule(parameter.members);
    case "scalar":
      return "plain";
  }
}

// -- Positions and shapes -------------------------------------------------------------------------------------

/** What a case expects: a copy refusal at a path, or (for a policy rule) its code and path. */
type Expected = { readonly path: string; readonly shape: hostInput.HostInputShape } | { readonly code: string; readonly path: string; readonly copy: boolean };

interface Case {
  readonly label: string;
  /** The parameter index in the copier's argument list. */
  readonly parameter: number;
  /** Replaces the plain value of that parameter. */
  readonly edit: (plain: unknown) => unknown;
  readonly expected: Expected;
}

/** The value at `names` below `root`, and a way to replace it. */
function at(root: unknown, names: readonly string[], replace: (value: unknown) => unknown): unknown {
  if (names.length === 0) return replace(root);
  const holder = root as Record<string, unknown>;
  holder[names[0]!] = at(holder[names[0]!], names.slice(1), replace);
  return root;
}

/** A copy of `holder` without `key`, over `prototype`. */
const without = (holder: unknown, key: string, prototype: object): object => {
  const out = Object.create(prototype) as Record<string, unknown>;
  // Defined, not assigned: an assignment would walk to the prototype, a Proxy's `set` trap among them.
  for (const [name, value] of Object.entries(holder as Record<string, unknown>)) {
    if (name !== key) Object.defineProperty(out, name, { value, writable: true, enumerable: true, configurable: true });
  }
  return out;
};

/** `holder` with `key` moved to a prototype between it and `Object.prototype`, as data or as a getter. */
const inherited = (holder: unknown, key: string, asGetter: boolean): object => {
  const middle = asGetter ? getter({}, key) : { [key]: (holder as Record<string, unknown>)[key] };
  return without(holder, key, middle);
};

const holeList = (): unknown[] => {
  const list = new Array<unknown>(1);
  Object.setPrototypeOf(list, getter(Object.create(Array.prototype) as object, "0"));
  return list;
};

interface Channel {
  /** The expected answer for a holder-level Proxy, a member's shape and a list's shape. */
  readonly holder: (path: string) => Expected;
  readonly member: (path: string, name: string, shape: "an accessor" | "inherited") => Expected;
  readonly prototype: (path: string) => Expected;
}

const COPY_CHANNEL: Channel = {
  holder: (path) => ({ path, shape: "a Proxy" }),
  member: (path, name, shape) => ({ path: `${path}.${name}`, shape }),
  prototype: (path) => ({ path, shape: "has a Proxy prototype" }),
};
const RULE_CHANNEL: Channel = {
  holder: () => ({ code: "unsupported_form", path: "", copy: true }),
  member: (_path, name, shape) => ({ code: shape === "an accessor" ? "accessor_member" : "unsupported_form", path: name, copy: true }),
  prototype: () => ({ code: "unsupported_form", path: "", copy: true }),
};

/** The cases of one holder at `names` (below parameter `parameter`), its members and their nested records. */
function holderCases(parameter: number, names: readonly string[], path: string, members: readonly { readonly name: string }[], channel: Channel, member: (name: string, memberPath: string, cases: Case[]) => void): Case[] {
  const cases: Case[] = [];
  const holderShapes: readonly [string, () => object][] = [
    ["a Proxy over an object", () => proxy({})],
    ["a Proxy over a function", () => proxy(() => undefined)],
    ["a Proxy over an array", () => proxy([])],
    ["a revoked Proxy", revoked],
  ];
  for (const [label, make] of holderShapes) cases.push({ label: `${path}: ${label}`, parameter, edit: (plain) => at(plain, names, make), expected: channel.holder(path) });
  for (const { name } of members) {
    cases.push({ label: `${path}.${name}: an own getter`, parameter, edit: (plain) => at(plain, names, (holder) => getter(holder as object, name)), expected: channel.member(path, name, "an accessor") });
    cases.push({ label: `${path}.${name}: an own setter alone`, parameter, edit: (plain) => at(plain, names, (holder) => setter(holder as object, name)), expected: channel.member(path, name, "an accessor") });
    cases.push({ label: `${path}.${name}: inherited data`, parameter, edit: (plain) => at(plain, names, (holder) => inherited(holder, name, false)), expected: channel.member(path, name, "inherited") });
    cases.push({ label: `${path}.${name}: an inherited getter`, parameter, edit: (plain) => at(plain, names, (holder) => inherited(holder, name, true)), expected: channel.member(path, name, "inherited") });
    cases.push({ label: `${path}.${name}: missing, over a Proxy prototype`, parameter, edit: (plain) => at(plain, names, (holder) => without(holder, name, proxy({}))), expected: channel.prototype(path) });
    member(name, `${path}.${name}`, cases);
  }
  return cases;
}

/** List shapes at `names`: answered as `expected(shape, index)`. */
function listCases(parameter: number, names: readonly string[], path: string, expected: (shape: hostInput.HostInputShape, element: boolean) => Expected, typed: boolean): Case[] {
  const cases: Case[] = [
    { label: `${path}: a Proxy over a list`, parameter, edit: (plain) => at(plain, names, () => proxy(["tenant-a"])), expected: expected("a Proxy", false) },
    { label: `${path}: a hole over an inherited getter`, parameter, edit: (plain) => at(plain, names, holeList), expected: expected("a list with a hole", true) },
    { label: `${path}: an accessor element`, parameter, edit: (plain) => at(plain, names, () => getter([], "0")), expected: expected("an accessor", true) },
    { label: `${path}: an array-like object`, parameter, edit: (plain) => at(plain, names, () => ({ 0: "tenant-a", length: 1 })), expected: expected("not a list of strings", false) },
  ];
  if (typed) cases.push({ label: `${path}: a non-string element`, parameter, edit: (plain) => at(plain, names, () => [7]), expected: expected("not a list of strings", false) });
  return cases;
}

/** Every case of an entry, from its copier's schema. */
function casesOf(schema: readonly ParameterSchema[]): Case[] {
  const cases: Case[] = [];
  schema.forEach((parameter, index) => {
    if (parameter.kind === "actor") {
      cases.push(
        ...holderCases(index, [], parameter.name, parameter.members, COPY_CHANNEL, (name, memberPath, out) => {
          const kind = parameter.members.find((member) => member.name === name)!.kind;
          if (kind === "text") out.push({ label: `${memberPath}: a number`, parameter: index, edit: (plain) => at(plain, [name], () => 8), expected: { path: memberPath, shape: "not a string" } });
          else out.push(...listCases(index, [name], memberPath, (shape, element) => ({ path: element ? `${memberPath}[0]` : memberPath, shape }), true));
        }),
      );
    } else if (parameter.kind === "record") {
      const record = (names: readonly string[], path: string, members: readonly RecordMemberSchema[]): Case[] =>
        holderCases(index, names, path, members, COPY_CHANNEL, (name, memberPath, out) => {
          const member = members.find((item) => item.name === name)!;
          if (member.kind === "record") out.push(...record([...names, name], memberPath, member.members));
        });
      cases.push(...record([], parameter.name, parameter.members));
    } else if (parameter.kind === "rule") {
      cases.push(
        ...holderCases(index, [], parameter.name, parameter.members, RULE_CHANNEL, (name, _memberPath, out) => {
          if (parameter.members.find((member) => member.name === name)!.kind !== "list") return;
          out.push(...listCases(index, [name], name, () => ({ code: "invalid_list", path: name, copy: false }), true));
        }),
      );
    }
  });
  return cases;
}

// -- Running an entry -----------------------------------------------------------------------------------------

const reasonOf = (path: string, shape: hostInput.HostInputShape): string =>
  `host input ${path} ${shape === "has a Proxy prototype" ? shape : `is ${shape}`}; the Kernel accepts plain data only`;

/** An Outcome envelope whose every member is a getter, over a Proxy prototype: the caller copy must leave it unread. */
const observableEnvelope = (): object => {
  const envelope = Object.create(proxy({})) as object;
  for (const key of ["executionId", "activationId", "writerEpoch", "baseProgressRevision", "progress", "next", "effects"]) getter(envelope, key);
  return envelope;
};

/** The entry's arguments, with `copied` (the copier's arguments, in order) in their host positions. */
function entryArguments(row: EntryRow, copied: readonly unknown[], w: World, envelope: () => object): unknown[] {
  return row.parameters.map((parameter) => {
    if (parameter.role === "host") return copied[row.copied.indexOf(parameter.name)];
    if (parameter.role === "envelope") return envelope();
    return w.capabilities[parameter.name];
  });
}

const call = (row: EntryRow, w: World, args: readonly unknown[]): unknown => {
  const receiver = (row.surface === "facade" ? w.facade : w.kernel) as unknown as Record<string, (...values: unknown[]) => unknown>;
  return receiver[row.name]!(...args);
};

/** The entry's complete answer to a refused copy, in its channel (design 01 §2.4). */
function expectAnswer(row: EntryRow, invoke: () => unknown, expected: Expected, label: string): void {
  if ("shape" in expected) {
    const reason = reasonOf(expected.path, expected.shape);
    if (row.refusal === "throw") {
      // Captured, then compared as plain data, so the failure is an equality assertion on the answer.
      let outcome: { readonly threw: boolean; readonly type: string | null; readonly message: string | null } = { threw: false, type: null, message: null };
      try {
        invoke();
      } catch (error) {
        outcome = { threw: true, type: error instanceof TypeError ? "TypeError" : typeof error, message: error instanceof Error ? error.message : null };
      }
      assert.deepEqual(outcome, { threw: true, type: "TypeError", message: reason }, label);
      return;
    }
    const want = {
      result: { ok: false, error: { classification: "malformed_value", reason, position: 0, executionId: null } },
      timer: { result: "unknown", reason: "malformed timer key", timeoutEventId: null },
      attempt: { attempted: false, reason: "unknown_effect" },
    }[row.refusal as "result" | "timer" | "attempt"];
    assert.deepEqual(invoke(), want, label);
    return;
  }
  assert.deepEqual(invoke(), { accepted: false, code: expected.code, path: expected.path }, label);
}

const copierOf = (row: EntryRow): ((...values: unknown[]) => unknown) => (hostInput as unknown as Record<string, (...values: unknown[]) => unknown>)[row.copier!]!;

const SHAPED = ENTRY_TABLE.filter((row) => row.copier !== null && row.refusal !== "none");

for (const row of SHAPED) {
  const schema = COPY_SCHEMAS[row.copier!]!;

  test(`entry ${row.number} ${row.name}: every schema position refuses each forbidden shape first, in its channel`, () => {
    const w = world();
    const cases = casesOf(schema);
    assert.ok(cases.length > 0, "the schema declares positions");
    // One baseline view for the whole test: each case must leave it as it was, and the comparison after
    // each case names that case. The foreign-call baseline is retaken after each comparison, since reading
    // the views may itself read the clock.
    const views = w.views();
    let calls = w.calls();
    for (const item of cases) {
      const copied = schema.map((parameter) => plainParameter(parameter, w));
      copied[item.parameter] = item.edit(copied[item.parameter]);
      const label = `${row.name} ${item.label}`;
      hostCalls = 0;
      // The copier's own refusal: its path and shape (the timer and attempt answers carry neither).
      if (!("code" in item.expected) || item.expected.copy) {
        const own = copierOf(row)(...copied);
        if ("shape" in item.expected) assert.deepEqual(own, { ok: false, path: item.expected.path, shape: item.expected.shape, reason: reasonOf(item.expected.path, item.expected.shape) }, label);
        else assert.deepEqual(own, { ok: false, code: item.expected.code, path: item.expected.path }, label);
      }
      expectAnswer(row, () => call(row, w, entryArguments(row, copied, w, observableEnvelope)), item.expected, label);
      assert.equal(hostCalls, 0, `${label}: no getter, setter or trap ran`);
      assert.equal(w.calls(), calls, `${label}: no clock, Driver, port or adapter call`);
      assert.equal(w.views(), views, `${label}: nothing changed`);
      calls = w.calls();
    }
  });

  test(`entry ${row.number} ${row.name}: the plain input and its positional twins are not copy refusals`, () => {
    const twins: { readonly label: string; readonly parameter: number; readonly edit: (plain: unknown) => unknown }[] = [{ label: "the full plain input", parameter: -1, edit: (plain) => plain }];
    schema.forEach((parameter, index) => {
      const holders = (names: readonly string[], path: string, members: readonly (RecordMemberSchema | ActorMemberSchema | RuleMemberSchema)[]): void => {
        twins.push({ label: `${path}: every member own, over a Proxy prototype`, parameter: index, edit: (plain) => at(plain, names, (holder) => without(holder, "", proxy({}))) });
        for (const member of members) {
          const memberPath = `${path}.${member.name}`;
          if (member.kind === "scalar" || member.kind === "bytes") twins.push({ label: `${memberPath}: a Proxy at a ${member.kind} position`, parameter: index, edit: (plain) => at(plain, [...names, member.name], () => proxy({})) });
          if (member.kind === "list" || member.kind === "optional list") {
            if (parameter.kind === "actor") twins.push({ label: `${memberPath}: a dense list over a Proxy prototype`, parameter: index, edit: (plain) => at(plain, [...names, member.name], () => Object.setPrototypeOf(["tenant-a"], proxy([]))) });
          }
          if (member.kind === "record") holders([...names, member.name], memberPath, member.members);
        }
      };
      if (parameter.kind === "actor" || parameter.kind === "record" || parameter.kind === "rule") holders([], parameter.name, parameter.members);
    });
    for (const twin of twins) {
      const w = world();
      const copied = schema.map((parameter) => plainParameter(parameter, w));
      if (twin.parameter >= 0) copied[twin.parameter] = twin.edit(copied[twin.parameter]);
      const label = `${row.name} ${twin.label}`;
      hostCalls = 0;
      const own = copierOf(row)(...copied) as { readonly ok: boolean };
      assert.equal(own.ok, true, `${label}: the copier accepts it`);
      const answer = call(row, w, entryArguments(row, copied, w, () => ({})));
      const refusal = (answer as { readonly ok?: boolean; readonly error?: { readonly reason?: string } }).error?.reason ?? "";
      assert.doesNotMatch(refusal, /^host input /, `${label}: the entry does not refuse it as a shape`);
      assert.equal(hostCalls, 0, `${label}: no getter, setter or trap ran`);
    }
  });
}

// -- The schema against the copiers and the table ------------------------------------------------------------

test("copy schemas: the table's copiers and COPY_SCHEMAS name the same copiers and parameters", () => {
  const copiers = ENTRY_TABLE.filter((row) => row.copier !== null);
  assert.deepEqual(Object.keys(COPY_SCHEMAS).sort(), [...new Set(copiers.map((row) => row.copier!))].sort());
  for (const row of copiers) assert.deepEqual(COPY_SCHEMAS[row.copier!]!.map((parameter) => parameter.name), row.copied, row.name);
});

/** The member tree a copy should have, from the schema. */
function treeOf(parameter: ParameterSchema): unknown {
  const record = (members: readonly RecordMemberSchema[]): unknown =>
    Object.fromEntries(members.map((member) => [member.name, member.kind === "record" ? record(member.members) : member.kind === "scalar" ? "leaf" : { copied: "leaf" }]));
  switch (parameter.kind) {
    case "actor":
      return Object.fromEntries(parameter.members.map((member) => [member.name, "leaf"]));
    case "record":
      return record(parameter.members);
    case "rule":
      return Object.fromEntries(parameter.members.map((member) => [member.name, { present: "leaf", value: "leaf" }]));
    default:
      return "leaf";
  }
}

/** The member tree of a copy: every own key, in order, down to the schema's leaves. */
function treeOfCopy(value: unknown, shape: unknown): unknown {
  if (shape === "leaf") return "leaf";
  assert.ok(typeof value === "object" && value !== null, "a record position copies as a record");
  assert.ok(Object.isFrozen(value), "a copied record is frozen");
  return Object.fromEntries(Object.keys(value).map((key) => [key, treeOfCopy((value as Record<string, unknown>)[key], (shape as Record<string, unknown>)[key] ?? "leaf")]));
}

test("copy schemas: each copier's copy of the full plain input has exactly the schema's member tree", () => {
  const w = world();
  const resultKey = (parameter: ParameterSchema): string => (parameter.kind === "actor" ? "actor" : parameter.kind === "target" ? "target" : "given");
  for (const [copier, schema] of Object.entries(COPY_SCHEMAS)) {
    const copy = (hostInput as unknown as Record<string, (...values: unknown[]) => unknown>)[copier]!(...schema.map((parameter) => plainParameter(parameter, w))) as Record<string, unknown>;
    if (schema.every((parameter) => parameter.kind === "scalar")) {
      assert.deepEqual(treeOfCopy(copy, Object.fromEntries(schema.map((parameter) => [parameter.name, "leaf"]))), Object.fromEntries(schema.map((parameter) => [parameter.name, "leaf"])), copier);
      continue;
    }
    const shape: Record<string, unknown> = { ok: "leaf" };
    for (const parameter of schema) shape[resultKey(parameter)] = treeOf(parameter);
    assert.equal(copy.ok, true, copier);
    assert.deepEqual(treeOfCopy(copy, shape), shape, copier);
  }
});
