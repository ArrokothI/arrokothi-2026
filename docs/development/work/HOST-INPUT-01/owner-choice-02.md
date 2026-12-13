# HOST-INPUT-01 owner choice 02 — design check 01's findings; the build starts

Recorded 2026-12-13 by the owner's planning session (Claude Code desktop, `claude-opus-5-5`).

## Context

[Design check 01](design-check-01.md) (Codex GPT-6, `9f6bdfb9`) returned **APPROVED WITH REQUIRED CHANGES**
for [design 01](design-01.md) under [owner choice 01](owner-choice-01.md): HI01-CHK-01 to -05, -07 and -08
(P1) and HI01-CHK-06, -09 and -10 (P2). Every criterion HI-1 to HI-6 has a route to closure. Under
[K2.2 release 02](../K2.2/release-02.md) decision 3, carried by [brief 01](brief-01.md), there is no second
check.

The planning session classified the findings:

- **HI01-CHK-01** asks for a limit: an exotic host object that `isProxy` does not detect, such as a `vm`
  context global, can run code during a descriptor query (the check's probe counted two trap calls). The
  no-host-code guarantee therefore holds for ordinary objects and detectable Proxies only. This fits the
  trusted, cooperative host boundary; containment needs isolation, not the Kernel.
- **HI01-CHK-03** includes a defect in accepted K2.2b: `readPolicyRule` reads declared members own-only, so
  a rule whose `accounts` is inherited is read as having no account constraint and installs an allow for
  any account (`packages/kernel/src/admission.ts:191-195` at the base). Refusing inherited declared members
  fixes it.
- **HI01-CHK-05** describes a consequence of release 01 decision 2: a Driver callback that rewrites a plain
  caller during takeover no longer changes the recorded namespace. It needs no new owner decision while
  every existing plain-data expectation stays unchanged.
- The rest are engineering requirements.

The owner's words, verbatim:

```text
Accept all
```

## Decisions

1. **All ten findings are required build changes**, with the counterexamples and outcomes design check 01
   states.
2. **017 records HI01-CHK-01's limit**: the no-host-code guarantee covers ordinary objects and detectable
   Proxies; an undetected interceptor or an exceptional descriptor query is outside it. The entry names its
   trigger and owner. The record also carries release 01's deferred caller handle and the callback limit.
3. **The K2.2b policy-rule defect is fixed in this packet** under HI-2. The implementation report names it as
   a defect in accepted K2.2b, with the inherited-`accounts` counterexample as a maintained row.
4. **Existing plain-data expectations stay unchanged.** New before/after observations from callbacks that
   rewrite inputs mid-call (HI01-CHK-05) are listed as consequences of release 01 decision 2. If an existing
   plain expectation would change, the implementer stops and returns to the owner.
5. **No addendum and no second check.** The build's first commit amends design 01 for owner choice 01 and
   each finding, before any code. Independent review verifies the amendments with the build.
6. **Effort:** the build runs at XHigh, Ultracode off (the planner's estimate of High was raised after eight
   P1 findings). The review runs at GPT-6 Extra High.
7. **The build starts** on `claude/host-input-01` from this record.
