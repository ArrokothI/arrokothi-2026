// Review B-02 probe. Node 26.10.0, run from the repository root at C2.
// No source file is written or copied: each variant edits one module in memory, in a fresh process.
//
//   node --no-warnings docs/development/work/K2.2/review-b-02/controls.mjs            # schedules at C2, then every variant
//   node --no-warnings docs/development/work/K2.2/review-b-02/controls.mjs schedules  # schedules only, at C2
//   node --no-warnings docs/development/work/K2.2/review-b-02/controls.mjs <variant>  # one variant: schedules and manifest rows
//
// The parent also runs the maintained runtime suites under each variant (`--import` this file with
// K22B_R02_VARIANT set) and prints their failure counts.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import { fileURLToPath } from "node:url";

const WITHDRAW_HEAD = "    const namespace = caller.namespace;\n    const basis = record.version;\n";
const WITHDRAW_RECORD = "    const withdrawal: WithdrawalRecord = PrimordialObjectFreeze({ effectId: intent.effectId, withdrawer: namespace,";
const ADMITTED = [
  "    const admitted = record.admission(intent.effectId);\n",
  "    if (admitted !== null) {\n",
  '      return ok(PrimordialObjectFreeze({ withdrawn: false as const, reason: "may_have_acted" as const, attemptId: admitted.attemptId, receipt: admitted.receipt }));\n',
  "    }\n",
].join("");
const ELIGIBLE = [
  '    if (isTerminal(record.state)) return ok(PrimordialObjectFreeze({ withdrawn: false as const, reason: "execution_ended" as const }));\n',
  '    if (!record.committed(intent)) return ok(PrimordialObjectFreeze({ withdrawn: false as const, reason: "not_committed" as const }));\n',
  '    if (record.refused(intent.effectId)) return ok(PrimordialObjectFreeze({ withdrawn: false as const, reason: "refused" as const }));\n',
].join("");
const CONSENT_HEAD = "    const namespace = approver.namespace;\n    const basis = record.version;\n";
const CONSENT_RECORD = "    const consent: ConsentRecord = PrimordialObjectFreeze({\n";

// Each variant: [module, [[old, new], ...]]. Every old text must occur exactly once.
const VARIANTS = {
  // Review B-01's H order for consent: basis first, namespace read while building the record.
  "h-consent": ["coordinator", [[CONSENT_HEAD, "    const basis = record.version;\n"], ["      approver: namespace,\n", "      approver: approver.namespace,\n"]]],
  // Review B-01's H order for withdrawal: basis first, eligibility before admission, namespace read at the record.
  "h-withdraw": ["coordinator", [[WITHDRAW_HEAD, "    const basis = record.version;\n"], [ADMITTED + ELIGIBLE, ELIGIBLE + ADMITTED], ["withdrawer: namespace,", "withdrawer: caller.namespace,"]]],
  // R01-02 alone reverted: eligibility answers before the admission lookup.
  "terminal-first": ["coordinator", [[ADMITTED + ELIGIBLE, ELIGIBLE + ADMITTED]]],
  // R01-01 partly applied ("moving only the basis"): namespace and basis after every decision.
  "late-consent": ["coordinator", [[CONSENT_HEAD, ""], [CONSENT_RECORD, CONSENT_HEAD + CONSENT_RECORD]]],
  "late-withdraw": ["coordinator", [[WITHDRAW_HEAD, ""], [WITHDRAW_RECORD, WITHDRAW_HEAD + WITHDRAW_RECORD]]],
  // R01-03 reverted: the wait-field helper for the two coordinates, and the value test for the retired option.
  "h-presence": ["outcome", [['const account = coordinateText(', 'const account = optionalText('], ['const resourceVersion = coordinateText(', 'const resourceVersion = optionalText(']]],
  "h-retired": ["effect-mode", [['if (hostMember(configuration, "admission", "presence")) {', 'if (hostMember(configuration, "admission") !== undefined) {']]],
  // R01-03 partly applied: presence of an own member only, no host prototype walk.
  "own-retired": ["effect-mode", [['if (hostMember(configuration, "admission", "presence")) {', 'if (Object.getOwnPropertyDescriptor(configuration, "admission") !== undefined) {']]],
};

const SUITES = [
  "packages/kernel/tests/admission-matrix.test.ts",
  "packages/kernel/tests/admission-policy.test.ts",
  "packages/kernel/tests/admission-consent.test.ts",
  "packages/kernel/tests/admission-record.test.ts",
  "packages/kernel/tests/effects-acceptance.test.ts",
  "packages/kernel/tests/effects-refusal.test.ts",
  "packages/kernel/tests/effects-replay.test.ts",
  "packages/kernel/tests/effects-dispatch.test.ts",
  "packages/kernel/tests/effects-binding.test.ts",
  "packages/kernel/tests/contract-admission.test.ts",
  "packages/kernel/tests/contract-oracle.test.ts",
  "packages/kernel/tests/poison-catalog.test.ts",
  "packages/kernel/tests/fault-oracle.test.ts",
];

const variant = process.env.K22B_R02_VARIANT ?? (process.argv[2] && process.argv[2] !== "schedules" ? process.argv[2] : null);
let applied = 0;
if (variant !== null) {
  assert.ok(Object.hasOwn(VARIANTS, variant), `unknown variant ${variant}`);
  const [file, edits] = VARIANTS[variant];
  registerHooks({ load(url, context, next) {
    if (!url.endsWith(`/packages/kernel/src/${file}.ts`)) return next(url, context);
    let source = readFileSync(new URL(url), "utf8");
    for (const [oldText, newText] of edits) {
      assert.equal(source.split(oldText).length, 2, `${variant}: one occurrence of ${JSON.stringify(oldText.slice(0, 60))}`);
      source = source.replace(oldText, newText);
    }
    applied++;
    return { shortCircuit: true, format: "module", source: stripTypeScriptTypes(source) };
  } });
}

// In a test child (`--import` with K22B_R02_VARIANT) this module only installs the hook.
if (!process.env.K22B_R02_VARIANT) {
  if (process.argv[2] === undefined) {
    execFileSync(process.execPath, ["--no-warnings", fileURLToPath(import.meta.url), "schedules"], { stdio: "inherit" });
    for (const name of Object.keys(VARIANTS)) {
      execFileSync(process.execPath, ["--no-warnings", fileURLToPath(import.meta.url), name], { stdio: "inherit" });
      const run = spawnSync(process.execPath, ["--no-warnings", "--import", import.meta.url, "--test", "--test-reporter=tap", ...SUITES], {
        encoding: "utf8", env: { ...process.env, K22B_R02_VARIANT: name }, maxBuffer: 1 << 28,
      });
      const count = (label) => Number(run.stdout.match(new RegExp(`^# ${label} (\\d+)$`, "m"))?.[1]);
      const failed = [...run.stdout.matchAll(/^\s*not ok \d+ - (.*)$/gm)].map((match) => match[1]).filter((title) => !/\.test\.ts$/.test(title));
      console.log(`${name}: suites tests=${count("tests")} pass=${count("pass")} fail=${count("fail")}`, failed.length === 0 ? "" : `failing: ${failed.slice(0, 12).join(" | ")}`);
    }
  } else {
    await main();
  }
}

async function main() {
  const root = "../../../../../packages/kernel/tests/";
  const { author, effect, effectKernel, effectsOf, openExchange, submit, kitContract, ALLOW_REPORT, rule } = await import(root + "effects-kit.ts");
  const { accepted } = await import(root + "harness.ts");
  const consentRule = rule("consent", "attenuate", "publish_report", { consent: "required" });

  function setup(rules) {
    const env = effectKernel({ rules });
    const open = openExchange(env);
    accepted(submit(env, open, { effects: [effect("p")] }));
    const [key] = env.facade.pendingEffects();
    return { env, key, view: () => effectsOf(env, open.executionId) };
  }
  // A caller whose `member` accessor makes one nested call and then answers the ordinary value.
  function reentering(base, member, nested) {
    const calls = [];
    const value = base[member];
    const actor = { ...base };
    Object.defineProperty(actor, member, { enumerable: true, get() { if (calls.length === 0) calls.push(nested()); return value; } });
    return { actor, calls };
  }
  const approver = { ...author, approveScopes: ["tenant-a"] };
  const outcome = (thunk) => { try { return thunk(); } catch (error) { return { threw: error.message.slice(0, 60) }; } };

  // Withdrawal: a nested call during the namespace read, then during the cancel-power read.
  const withdrawals = {};
  for (const [member, inner] of [["namespace", "withdraw"], ["namespace", "attempt"], ["namespace", "cancel"], ["namespace", "revoke"], ["cancelScopes", "attempt"], ["cancelScopes", "withdraw"]]) {
    const { env, key, view } = setup([ALLOW_REPORT]);
    const nested = {
      withdraw: () => accepted(env.facade.withdrawEffect(author, key)),
      attempt: () => env.effects.attemptEffect(key),
      cancel: () => accepted(env.kernel.cancelExecution(author, key.executionId)),
      revoke: () => env.facade.removePolicyRule("tenant-a", "allow-report"),
    }[inner];
    const { actor, calls } = reentering(author, member, nested);
    const outer = outcome(() => accepted(env.facade.withdrawEffect(actor, key)));
    const v = view();
    const facts = { inner: calls.length, wd: v.withdrawals.map((w) => w.position), rows: v.attempts.length, inv: env.spies.invoked.length };
    let text = outer.threw ? `threw ${outer.threw}` : outer.withdrawn ? `${outer.repeated ? "repeat" : "wd"}@${outer.withdrawal.position}` : outer.reason;
    if (!outer.threw && inner === "withdraw" && outer.withdrawn) text += outer.withdrawal === calls[0].withdrawal ? " same-object" : " other-object";
    if (!outer.threw && inner === "attempt" && outer.reason === "may_have_acted") text += outer.receipt === calls[0].receipt && outer.receipt === v.attempts[0].receipt ? " same-receipt" : " other-receipt";
    withdrawals[`${member}/${inner}`] = `${text}; ${JSON.stringify(facts)}`;
  }
  // Consent: a nested call during the namespace read, then during the approve-power read.
  const consents = {};
  for (const [member, inner, rules] of [["namespace", "attempt", [ALLOW_REPORT]], ["namespace", "approve", [ALLOW_REPORT, consentRule]], ["namespace", "cancel", [ALLOW_REPORT]], ["namespace", "withdraw", [ALLOW_REPORT]], ["approveScopes", "attempt", [ALLOW_REPORT]], ["approveScopes", "withdraw", [ALLOW_REPORT]]]) {
    const { env, key, view } = setup(rules);
    const request = { ...key, contract: kitContract(env), decision: "approve" };
    const nested = {
      attempt: () => env.effects.attemptEffect(key),
      approve: () => accepted(env.facade.decideConsent(approver, request)),
      cancel: () => accepted(env.kernel.cancelExecution(author, key.executionId)),
      withdraw: () => accepted(env.facade.withdrawEffect(author, key)),
    }[inner];
    const { actor, calls } = reentering(approver, member, nested);
    const outer = outcome(() => accepted(env.facade.decideConsent(actor, request)));
    const v = view();
    const facts = { inner: calls.length, cons: v.consents.map((c) => c.position), wd: v.withdrawals.map((w) => w.position), rows: v.attempts.length, inv: env.spies.invoked.length };
    let text = outer.threw ? `threw ${outer.threw}` : outer.accepted ? `${outer.repeated ? "repeat" : "consent"}:${outer.consent.decision}@${outer.consent.position}` : outer.reason;
    if (!outer.threw && outer.repeated) text += outer.consent === calls[0].consent ? " same-object" : " other-object";
    consents[`${member}/${inner}`] = `${text}; ${JSON.stringify(facts)}`;
  }

  // Every maintained admission row under this variant (unmodified C2 matches all of them).
  const { MANIFEST, observe } = await import(root + "admission-runs.ts");
  assert.equal(applied, variant === null ? 0 : 1);
  const mismatched = Object.keys(MANIFEST.rows).filter((id) => !id.startsWith("ABL-") && observe(id) !== MANIFEST.rows[id].observation);
  console.log(`== ${variant ?? "C2 unmodified"}`);
  console.log("withdraw outer:", withdrawals);
  console.log("consent outer:", consents);
  console.log(`manifest rows: ${Object.keys(MANIFEST.rows).filter((id) => !id.startsWith("ABL-")).length}, mismatched: ${mismatched.length}`, mismatched.length === 0 ? "" : mismatched.join(", "));
}
