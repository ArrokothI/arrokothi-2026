/**
 * K2.2b: the policy rules of production admission and the decision over them (design B-01 §1.3, as
 * amended by owner choice B-01). Internal: `index.ts` re-exports nothing from this module.
 *
 * A rule is data. The Kernel validates it when the host adds it, keeps a frozen copy, and evaluates the
 * rules itself: there is no policy port, so no remote policy source can plug in and no decision waits on
 * one (017). Nothing here calls caller, host or Driver code. `readPolicyRule` reads a host-supplied rule
 * own data only, after refusing a Proxy, so no accessor or trap runs; everything else works on frozen
 * Kernel copies.
 *
 * ## The decision
 *
 * For a request `r` and the set `S` of the scope's rules in force, `decidePolicy` answers, in this fixed
 * order of checks: a matching deny (`deny`), no matching allow (`no_allow`), a failing attenuation
 * (`attenuation`), otherwise permitted, with whether some attenuation requires consent. Each step
 * quantifies over the set, so the answer never depends on the order rules arrived in, and the cited rule
 * IDs are sorted by UTF-16 code units, so the evidence does not either. Allows combine as a union, and
 * attenuations as an intersection. Allows combine only under the one policy contract this binding
 * supports: a rule naming another contract is refused when added (owner choice B-01, Q3).
 *
 * ## Cost
 *
 * One decision over R rules with lists of at most a accounts and v revisions, comparing identity text of
 * at most L code units, is O(R·(a+v)·L), plus O(k²·L) to sort the k cited IDs (k ≤ R; insertion sort,
 * no built-in sort reached). Every size is set by the trusted host's administration (017).
 */

import { identityTextIssue, isProxyValue } from "./canonical-bytes.ts";
import { appendOwn, defineAt, descriptorValue, isDataDescriptor, readAt } from "./own-array.ts";

const PrimordialObjectFreeze = Object.freeze;
const PrimordialGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const PrimordialArrayIsArray = Array.isArray;
const PrimordialReflectOwnKeys = Reflect.ownKeys;

/** The one policy contract this binding supports. */
export const POLICY_CONTRACT = "arrokothi.policy/k2.2b/1";

export type PolicyKind = "allow" | "deny" | "attenuate";

/**
 * One validated rule: a frozen Kernel copy. Absent constraints are `null`; present lists are non-empty,
 * distinct identity text, stored sorted, so two rules with the same members in another order are equal.
 */
export interface PolicyRule {
  readonly ruleId: string;
  readonly contract: string;
  readonly scope: string;
  readonly kind: PolicyKind;
  readonly operation: string;
  /** Allow and deny: narrows what the rule matches. Attenuate: the accounts a request must name. */
  readonly accounts: readonly string[] | null;
  /** Attenuate only: the revisions a request must name. */
  readonly revisions: readonly string[] | null;
  /** Attenuate only. */
  readonly consent: "required" | null;
}

/** Why a rule was refused, and where. `path` is `""` for the rule itself. */
export type RuleCode =
  | "unsupported_form"
  | "accessor_member"
  | "unknown_member"
  | "missing_member"
  | "invalid_text"
  | "invalid_kind"
  | "invalid_list"
  | "invalid_consent"
  | "misplaced_constraint"
  | "no_constraint"
  | "unknown_policy_contract";

export type RuleReading = { readonly ok: true; readonly rule: PolicyRule } | { readonly ok: false; readonly code: RuleCode; readonly path: string };

/** What the decision is asked about: the committed intent's coordinates. */
export interface PolicyRequest {
  readonly operation: string;
  readonly operationRevision: string;
  readonly account: string | null;
}

export type PolicyDecision =
  | { readonly permitted: false; readonly policy: "deny" | "no_allow" | "attenuation"; readonly rules: readonly string[] }
  | { readonly permitted: true; readonly allows: readonly string[]; readonly attenuations: readonly string[]; readonly consentRequired: boolean };

const RULE_MEMBERS: readonly string[] = PrimordialObjectFreeze(["ruleId", "contract", "scope", "kind", "operation", "accounts", "revisions", "consent"]);
/** The three identity-text members, in the order they are checked. */
const TEXT_MEMBERS: readonly string[] = PrimordialObjectFreeze(["ruleId", "contract", "scope"]);
const NO_IDS: readonly string[] = PrimordialObjectFreeze([] as string[]);

const identityText = (value: unknown): value is string => typeof value === "string" && identityTextIssue(value) === null;

const refused = (code: RuleCode, path: string): RuleReading => PrimordialObjectFreeze({ ok: false as const, code, path });

/** Whether `list` holds `text`. A full scan: the work depends only on the list's length. */
export const listed = (list: readonly string[], text: string): boolean => {
  let found = false;
  for (let index = 0; index < list.length; index += 1) {
    if (readAt(list, index) === text) found = true;
  }
  return found;
};

/** A frozen copy of `ids` sorted by UTF-16 code units. Insertion sort with `<`: no built-in sort. */
export const sortedIds = (ids: readonly string[]): readonly string[] => {
  if (ids.length === 0) return NO_IDS;
  const out: string[] = [];
  for (let index = 0; index < ids.length; index += 1) {
    const id = readAt(ids, index) as string;
    appendOwn(out, id);
    let at = out.length - 1;
    while (at > 0 && id < (readAt(out, at - 1) as string)) {
      defineAt(out, at, readAt(out, at - 1) as string);
      at -= 1;
    }
    defineAt(out, at, id);
  }
  return PrimordialObjectFreeze(out);
};

/** A frozen copy of `rules` sorted by rule ID (UTF-16 code units), for the host's read. Insertion sort. */
export const sortedRules = (rules: readonly PolicyRule[]): readonly PolicyRule[] => {
  const out: PolicyRule[] = [];
  for (let index = 0; index < rules.length; index += 1) {
    const rule = readAt(rules, index) as PolicyRule;
    appendOwn(out, rule);
    let at = out.length - 1;
    while (at > 0 && rule.ruleId < (readAt(out, at - 1) as PolicyRule).ruleId) {
      defineAt(out, at, readAt(out, at - 1) as PolicyRule);
      at -= 1;
    }
    defineAt(out, at, rule);
  }
  return PrimordialObjectFreeze(out);
};

/** One own data member of a non-Proxy object: absent, its value, or `null` for an accessor. */
const ownData = (holder: object, key: string): { readonly present: boolean; readonly value: unknown } | null => {
  const descriptor = PrimordialGetOwnPropertyDescriptor(holder, key);
  if (descriptor === undefined) return { present: false, value: undefined };
  if (!isDataDescriptor(descriptor)) return null;
  return { present: true, value: descriptorValue(descriptor) };
};

/** A non-empty list of distinct identity text, copied and sorted, or `null`. */
const textList = (value: unknown): readonly string[] | null => {
  if (value === null || typeof value !== "object" || isProxyValue(value) || !PrimordialArrayIsArray(value)) return null;
  const length = ownData(value, "length");
  if (length === null || typeof length.value !== "number" || length.value < 1) return null;
  const copied: string[] = [];
  for (let index = 0; index < length.value; index += 1) {
    const entry = ownData(value, `${index}`);
    if (entry === null || !entry.present || !identityText(entry.value) || listed(copied, entry.value)) return null;
    appendOwn(copied, entry.value);
  }
  return sortedIds(copied);
};

/**
 * Validates one host-supplied rule and returns a frozen Kernel copy, or the first refusal: the form,
 * then any accessor or unknown member (in own-key order), then each member in declaration order, then
 * where the constraints sit, then the contract. Reads own data only, after refusing a Proxy.
 */
export function readPolicyRule(value: unknown): RuleReading {
  try {
    if (value === null || typeof value !== "object" || isProxyValue(value) || PrimordialArrayIsArray(value)) return refused("unsupported_form", "");
    const keys = PrimordialReflectOwnKeys(value);
    for (let index = 0; index < keys.length; index += 1) {
      const key = readAt(keys, index);
      if (typeof key !== "string") return refused("unsupported_form", "");
      const member = ownData(value, key);
      if (member === null) return refused("accessor_member", key);
      if (!listed(RULE_MEMBERS, key)) return refused("unknown_member", key);
    }
    const texts: string[] = [];
    for (let index = 0; index < TEXT_MEMBERS.length; index += 1) {
      const name = readAt(TEXT_MEMBERS, index) as string;
      const member = ownData(value, name) as { readonly present: boolean; readonly value: unknown };
      if (!member.present) return refused("missing_member", name);
      if (!identityText(member.value)) return refused("invalid_text", name);
      appendOwn(texts, member.value);
    }
    const kindMember = ownData(value, "kind") as { readonly present: boolean; readonly value: unknown };
    if (!kindMember.present) return refused("missing_member", "kind");
    const kind = kindMember.value;
    if (kind !== "allow" && kind !== "deny" && kind !== "attenuate") return refused("invalid_kind", "kind");
    const operationMember = ownData(value, "operation") as { readonly present: boolean; readonly value: unknown };
    if (!operationMember.present) return refused("missing_member", "operation");
    if (!identityText(operationMember.value)) return refused("invalid_text", "operation");
    let accounts: readonly string[] | null = null;
    const accountsMember = ownData(value, "accounts") as { readonly present: boolean; readonly value: unknown };
    if (accountsMember.present) {
      accounts = textList(accountsMember.value);
      if (accounts === null) return refused("invalid_list", "accounts");
    }
    let revisions: readonly string[] | null = null;
    const revisionsMember = ownData(value, "revisions") as { readonly present: boolean; readonly value: unknown };
    if (revisionsMember.present) {
      revisions = textList(revisionsMember.value);
      if (revisions === null) return refused("invalid_list", "revisions");
    }
    let consent: "required" | null = null;
    const consentMember = ownData(value, "consent") as { readonly present: boolean; readonly value: unknown };
    if (consentMember.present) {
      if (kind === "attenuate" && consentMember.value !== "required") return refused("invalid_consent", "consent");
      consent = "required";
    }
    if (kind !== "attenuate" && revisions !== null) return refused("misplaced_constraint", "revisions");
    if (kind !== "attenuate" && consentMember.present) return refused("misplaced_constraint", "consent");
    if (kind === "attenuate" && accounts === null && revisions === null && consent === null) return refused("no_constraint", "");
    if (readAt(texts, 1) !== POLICY_CONTRACT) return refused("unknown_policy_contract", "contract");
    const rule: PolicyRule = PrimordialObjectFreeze({
      ruleId: readAt(texts, 0) as string,
      contract: readAt(texts, 1) as string,
      scope: readAt(texts, 2) as string,
      kind,
      operation: operationMember.value as string,
      accounts,
      revisions,
      consent,
    });
    return PrimordialObjectFreeze({ ok: true as const, rule });
  } catch {
    return refused("unsupported_form", "");
  }
}

const sameList = (left: readonly string[] | null, right: readonly string[] | null): boolean => {
  if (left === null || right === null) return left === right;
  if (left.length !== right.length) return false;
  let same = true;
  for (let index = 0; index < left.length; index += 1) {
    if (readAt(left, index) !== readAt(right, index)) same = false;
  }
  return same;
};

/** Whether two validated rules are identical: an identical re-add changes nothing. */
export const sameRule = (left: PolicyRule, right: PolicyRule): boolean =>
  left.ruleId === right.ruleId &&
  left.contract === right.contract &&
  left.scope === right.scope &&
  left.kind === right.kind &&
  left.operation === right.operation &&
  sameList(left.accounts, right.accounts) &&
  sameList(left.revisions, right.revisions) &&
  left.consent === right.consent;

/** Whether an allow or a deny matches the request's account: no accounts, or a list that names it. */
const matchesAccount = (rule: PolicyRule, account: string | null): boolean => rule.accounts === null || (account !== null && listed(rule.accounts, account));

/** Whether an attenuation fails the request: an account or a revision outside its lists. A request with no account is in no list. */
const failsAttenuation = (rule: PolicyRule, request: PolicyRequest): boolean =>
  (rule.accounts !== null && (request.account === null || !listed(rule.accounts, request.account))) ||
  (rule.revisions !== null && !listed(rule.revisions, request.operationRevision));

/** The decision for one request over the scope's rules in force (design B-01 §1.3). Pure. */
export function decidePolicy(rules: readonly PolicyRule[], request: PolicyRequest): PolicyDecision {
  const denies: string[] = [];
  const allows: string[] = [];
  const attenuations: string[] = [];
  const failing: string[] = [];
  let consentRequired = false;
  for (let index = 0; index < rules.length; index += 1) {
    const rule = readAt(rules, index) as PolicyRule;
    if (rule.operation !== request.operation) continue;
    if (rule.kind === "deny" && matchesAccount(rule, request.account)) appendOwn(denies, rule.ruleId);
    if (rule.kind === "allow" && matchesAccount(rule, request.account)) appendOwn(allows, rule.ruleId);
    if (rule.kind === "attenuate") {
      appendOwn(attenuations, rule.ruleId);
      if (failsAttenuation(rule, request)) appendOwn(failing, rule.ruleId);
      if (rule.consent === "required") consentRequired = true;
    }
  }
  if (denies.length > 0) return PrimordialObjectFreeze({ permitted: false as const, policy: "deny" as const, rules: sortedIds(denies) });
  if (allows.length === 0) return PrimordialObjectFreeze({ permitted: false as const, policy: "no_allow" as const, rules: NO_IDS });
  if (failing.length > 0) return PrimordialObjectFreeze({ permitted: false as const, policy: "attenuation" as const, rules: sortedIds(failing) });
  return PrimordialObjectFreeze({ permitted: true as const, allows: sortedIds(allows), attenuations: sortedIds(attenuations), consentRequired });
}
