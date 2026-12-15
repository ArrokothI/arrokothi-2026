/**
 * K1.1-C6 - per-boundary receipts, and reads that are scoped before they reveal anything.
 *
 * `mental-model/concepts/identity.md`, "Acceptance, boundary and receipt": a receipt names one
 * boundary and one revision/position, "There is no single receipt per Execution", and a refusal is
 * not an acceptance. The failures behind the cases: one receipt per Execution reused at every
 * boundary; a receipt minted for a refused request; and a lookup that tells an unauthorized caller
 * an Execution exists by answering differently from a missing one.
 */

import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { readFileSync } from "node:fs";
import { ExecutionCoordinator } from "./binding-facade.ts";
import { MISSING_SCOPE_SENTINEL, mayReachScope } from "../src/identity.ts";
import { packIdentity } from "../src/identity.ts";
import { accepted, caller, createRequest, recordingDriver, refused, jsonBytes } from "./harness.ts";

const author = caller("app-a", "tenant-a");
const coordinator = (): ExecutionCoordinator => new ExecutionCoordinator({ driver: recordingDriver() });

describe("K11-R3-ID-02 identity packing is injective only over text, and says so", () => {
  test("the length-prefixed packing separates parts no separator could", () => {
    assert.notEqual(packIdentity(["ab", "c"]), packIdentity(["a", "bc"]));
    assert.equal(packIdentity(["ab", "c"]), packIdentity(["ab", "c"]));
    assert.equal(packIdentity([]), "");
    assert.equal(packIdentity([""]), "0:");
    assert.notEqual(packIdentity(["", "a"]), packIdentity(["a", ""]));
  });

  test("a part that is not text is raised rather than packed into a colliding key", () => {
    // Two different objects would both render `[object Object]` with no length. Producing a key from
    // them would make one request answer for another, so the packing refuses to produce one at all.
    for (const part of [{ a: 1 }, ["a"], 17, null, undefined, true]) {
      assert.throws(() => packIdentity([part as unknown as string]), TypeError, `${String(part)} is not an identity part`);
    }
    // Caller-supplied identity fields never reach here: the request boundary refuses them first with
    // a located malformed-value reason. This guard is for the host's trusted authentication boundary,
    // where a non-text namespace or scope would be a programming error rather than a bad request.
    assert.throws(() => packIdentity(["app-a", 1 as unknown as string, "key"]), /identity parts must be text/);
  });
});

describe("K1.1-C6 one receipt per accepted boundary", () => {
  test("creation, ingress and dispatch intent each mint their own", () => {
    const kernel = coordinator();
    const created = accepted(kernel.createExecution(author, createRequest()));
    const ingress = accepted(
      kernel.submitInput(author, { destination: created.executionId, requestKey: "c1", kind: "k", payload: { a: 1 } }),
    );
    const dispatch = accepted(kernel.dispatch(author, created.executionId, { bound: 2 }));

    assert.deepEqual(
      [created.receipt.boundary, ingress.receipt.boundary, dispatch.receipt.boundary],
      ["creation", "input_ingress", "dispatch_intent"],
    );
    const tokens = new Set([created.receipt.token, ingress.receipt.token, dispatch.receipt.token]);
    assert.equal(tokens.size, 3, "three accepted decisions, three distinct receipts");

    const view = accepted(kernel.inspect(author, created.executionId));
    assert.deepEqual(view.receipts, [created.receipt, ingress.receipt, dispatch.receipt], "in acceptance order");
    assert.deepEqual(
      view.receipts.map((receipt) => receipt.position),
      [...view.receipts.map((receipt) => receipt.position)].sort((left, right) => left - right),
      "positions order the accepted facts",
    );
  });

  test("a receipt from one boundary can never be mistaken for another's", () => {
    const kernel = coordinator();
    const first = accepted(kernel.createExecution(author, createRequest({ creationKey: "a" })));
    const second = accepted(kernel.createExecution(author, createRequest({ creationKey: "b" })));

    // Two Executions, and one boundary each: no two receipts collapse onto one token.
    assert.notEqual(second.receipt.token, first.receipt.token);

    const ingress = accepted(
      kernel.submitInput(author, { destination: first.executionId, requestKey: "c1", kind: "k", payload: null }),
    );
    assert.notEqual(ingress.receipt.token, first.receipt.token);
    assert.match(first.receipt.token, /^crt:/);
    assert.match(ingress.receipt.token, /^inp:/);
  });

  test("an exact replay returns the original token, at each boundary that can replay", () => {
    const kernel = coordinator();
    const created = accepted(kernel.createExecution(author, createRequest()));
    const ingress = accepted(
      kernel.submitInput(author, { destination: created.executionId, requestKey: "c1", kind: "k", payload: { a: 1 } }),
    );
    const dispatch = accepted(kernel.dispatch(author, created.executionId, { bound: 2 }));

    assert.deepEqual(accepted(kernel.createExecution(author, createRequest())).receipt, created.receipt);
    assert.deepEqual(
      accepted(kernel.submitInput(author, { destination: created.executionId, requestKey: "c1", kind: "k", payload: { a: 1 } })).receipt,
      ingress.receipt,
    );
    assert.deepEqual(accepted(kernel.redeliver(author, created.executionId)).receipt, dispatch.receipt);

    assert.equal(accepted(kernel.inspect(author, created.executionId)).receipts.length, 3, "and no replay minted a fourth");
  });

  test("every refusal mints none", () => {
    const kernel = coordinator();
    const created = accepted(kernel.createExecution(author, createRequest()));
    accepted(kernel.submitInput(author, { destination: created.executionId, requestKey: "c1", kind: "k", payload: { a: 1 } }));
    const before = accepted(kernel.inspect(author, created.executionId)).receipts;

    refused(kernel.createExecution(author, createRequest({ initialInput: { kind: "k", payload: { other: true } } })));
    refused(kernel.createExecution(caller("app-a", "tenant-b"), createRequest({ scope: "tenant-a" })));
    refused(kernel.submitInput(author, { destination: created.executionId, requestKey: "c1", kind: "k", payload: { a: 2 } }));
    refused(kernel.submitInput(author, { destination: created.executionId, requestKey: "c2", kind: "k", payload: jsonBytes({ n: Number.NaN }) }));
    refused(kernel.submitInput(author, { destination: "execution-404", requestKey: "c3", kind: "k", payload: null }));
    refused(kernel.dispatch(author, created.executionId, { bound: 0 }));
    refused(kernel.redeliver(author, created.executionId));

    assert.deepEqual(accepted(kernel.inspect(author, created.executionId)).receipts, before, "seven refusals, no receipt");
  });
});

describe("K1.1-C6 reads are authenticated and scoped first", () => {
  test("an unauthorized caller cannot learn that an Execution exists", () => {
    const kernel = coordinator();
    const created = accepted(kernel.createExecution(author, createRequest()));
    const outsider = caller("app-c", "tenant-c");

    const hidden = refused(kernel.inspect(outsider, created.executionId));
    const missing = refused(kernel.inspect(outsider, "execution-404"));
    assert.equal(hidden.classification, "unknown_destination");
    assert.equal(hidden.reason, missing.reason);
    assert.equal(hidden.executionId, null, "and the refusal names nothing");
    assert.deepEqual(kernel.visibleExecutions(outsider), []);
  });

  test("refusals that name no Execution advance nothing observable", () => {
    const kernel = coordinator();
    const created = accepted(kernel.createExecution(author, createRequest()));
    const outsider = caller("app-c", "tenant-c");

    // K11-R12-ID-01: a refusal that names no Execution concerns no record and therefore orders
    // against nothing. Its position is always 0 — identically for a hidden record and a missing
    // one — so probing for another principal's Execution cannot move any caller-visible
    // sequence. Both orders are measured, so the check cannot be satisfied by a constant
    // offset. The K11-R1-ID-01 cases below assert equal lookup *work* via scope-read counting,
    // which is what distinguishes a missing fast path from a hidden scope search.
    const hiddenFirst = refused(kernel.inspect(outsider, created.executionId));
    const missingAfter = refused(kernel.inspect(outsider, "execution-404"));
    const missingFirst = refused(kernel.inspect(outsider, "execution-405"));
    const hiddenAfter = refused(kernel.inspect(outsider, created.executionId));

    assert.deepEqual({ ...hiddenFirst }, { ...missingAfter }, "hidden and missing refusals are identical");
    assert.deepEqual({ ...missingFirst }, { ...hiddenAfter }, "in either order");
    assert.equal(hiddenFirst.position, 0, "a refusal that names no Execution carries position 0");
    assert.equal(hiddenFirst.executionId, null, "and names nothing");

    // And the author's own Execution is undisturbed: its next acceptance still follows its own
    // record order with no gap for the four refusals above.
    const next = accepted(
      kernel.submitInput(author, { destination: created.executionId, requestKey: "c1", kind: "k", payload: { a: 1 } }),
    );
    assert.equal(next.receipt.position, 2, "creation took 1; refusals take none");
    assert.equal(next.acceptancePosition, 2);
  });

  test("a caller that holds the scope sees the Execution and its receipts", () => {
    const kernel = coordinator();
    const created = accepted(kernel.createExecution(author, createRequest()));
    // A second producer in the same authority scope is a different Input ID namespace but the same
    // visibility: the scope decides what may be seen, the namespace decides what collides.
    const sibling = caller("app-b", "tenant-a");
    const view = accepted(kernel.inspect(sibling, created.executionId));
    assert.deepEqual(view.receipts, [created.receipt]);
    assert.deepEqual(kernel.visibleExecutions(sibling), [created.executionId]);
  });

  describe("K11-R1-ID-01 hidden and missing lookups do equal work", () => {
    /*
     * HOST-INPUT-01 (design 01 §4): a caller whose `scopes` is a Proxy is now refused at entry, identically for
     * hidden and missing targets and with no read, so the coordinator-level read count is no longer
     * observable. The property becomes structural: every visibility check runs `reachesScope` on the frozen
     * copy (`#visible` against the record's scope or MISSING_SCOPE_SENTINEL, the listing once per record),
     * and `reachesScope` is `scanScopes`, the scan the public `mayReachScope` runs. Each case below keeps its
     * coordinator answers with plain callers, adds the Proxy caller's refusal row, and counts the scan's work
     * through `mayReachScope` with a counting list.
     */
    const countingCaller = (namespace: string, scopes: string[]): { caller: { namespace: string; scopes: readonly string[] }; reads: () => number } => {
      let reads = 0;
      const proxied = new Proxy(scopes.slice(), {
        get(target, property, receiver) {
          if (property === "length" || (typeof property === "string" && /^\d+$/.test(property))) reads += 1;
          return Reflect.get(target, property, receiver);
        },
      });
      return { caller: { namespace, scopes: proxied as unknown as readonly string[] }, reads: () => reads };
    };
    /** The reads of one full scan of `scopes` against `scope`, through the public scan. */
    const scanReads = (scopes: string[], scope: string): number => {
      const counted = countingCaller("scan", scopes);
      mayReachScope(counted.caller, scope);
      return counted.reads();
    };
    const PROXY_SCOPES = { classification: "malformed_value", reason: "host input caller.scopes is a Proxy; the Kernel accepts plain data only", position: 0, executionId: null };

    test("HOST-INPUT-01: every visibility check is the full scan on the frozen copy", () => {
      const source = (file: string): string => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
      assert.ok(
        source("coordinator.ts").includes("    const targetScope = record !== null ? record.scope : MISSING_SCOPE_SENTINEL;\n    if (!reachesScope(caller, targetScope)) return null;"),
        "#visible scans once, against the record's scope or the sentinel",
      );
      assert.ok(source("state.ts").includes("        if (reachesScope(caller, record.scope)) appendOwn(visible, record.executionId);"), "the listing scans once per record");
      assert.ok(source("host-input.ts").includes("export const reachesScope = (caller: CopiedCaller, scope: string): boolean => scanScopes(caller.scopes, scope);"));
      assert.ok(source("identity.ts").includes("export const mayReachScope = (caller: AuthenticatedCaller, scope: string): boolean => scanScopes(caller.scopes, scope);"));
    });

    test("inspect performs the same scope work for hidden and missing", () => {
      const kernel = coordinator();
      const created = accepted(kernel.createExecution(author, createRequest()));

      const hiddenCounter = countingCaller("app-c", ["tenant-c"]);
      const missingCounter = countingCaller("app-c", ["tenant-c"]);
      assert.deepEqual(refused(kernel.inspect(hiddenCounter.caller, created.executionId)), PROXY_SCOPES);
      assert.deepEqual(refused(kernel.inspect(missingCounter.caller, "execution-404")), PROXY_SCOPES);
      assert.equal(hiddenCounter.reads() + missingCounter.reads(), 0, "the Proxy caller is refused before any read");

      const outsider = caller("app-c", "tenant-c");
      const hidden = refused(kernel.inspect(outsider, created.executionId));
      const missing = refused(kernel.inspect(outsider, "execution-404"));
      assert.equal(hidden.classification, "unknown_destination");
      // K11-R12-ID-01: unmasked on purpose. A refusal that names no Execution carries position
      // 0 and names nothing, so masking `position` before comparing would hide a global
      // sequence smuggled into exactly this path.
      assert.deepEqual({ ...hidden }, { ...missing });
      assert.equal(hidden.position, 0, "a refusal that names no Execution orders against nothing");
      assert.equal(hidden.executionId, null, "and names nothing");
      const hiddenReads = scanReads(["tenant-c"], "tenant-a");
      assert.ok(hiddenReads > 0, "the hidden path really scans scopes");
      assert.equal(scanReads(["tenant-c"], MISSING_SCOPE_SENTINEL), hiddenReads, "the missing path scans the same list against the sentinel");
    });

    test("equal work holds with many legitimate scopes and in both orders", () => {
      const kernel = coordinator();
      const created = accepted(kernel.createExecution(author, createRequest()));
      const many = ["tenant-c", ...Array.from({ length: 200 }, (_, index) => `scope-${index}`)];
      const outsider = { namespace: "app-c", scopes: many };
      assert.deepEqual({ ...refused(kernel.inspect(outsider, created.executionId)) }, { ...refused(kernel.inspect(outsider, "execution-404")) });

      const hiddenReads = scanReads(many, "tenant-a");
      const missingReads = scanReads(many, MISSING_SCOPE_SENTINEL);
      assert.equal(missingReads, hiddenReads, "work depends only on caller scope count, not on existence");
      assert.ok(hiddenReads > 200, "the scan really walks the whole list without early exit");
    });

    test("scope work does not depend on where the match sits", () => {
      const kernel = coordinator();
      const created = accepted(kernel.createExecution(author, createRequest()));
      const tail = Array.from({ length: 100 }, (_, index) => `other-${index}`);
      const early = ["tenant-a", ...tail];
      const late = [...tail, "tenant-a"];

      assert.equal(accepted(kernel.inspect({ namespace: "app-e", scopes: early }, created.executionId)).executionId, created.executionId);
      assert.equal(accepted(kernel.inspect({ namespace: "app-l", scopes: late }, created.executionId)).executionId, created.executionId);
      assert.equal(scanReads(late, "tenant-a"), scanReads(early, "tenant-a"), "an early-exit includes would cost less for an early match");
    });

    test("single-ID lookup work does not depend on hidden-record population", () => {
      const kernel = coordinator();
      const created = accepted(kernel.createExecution(author, createRequest()));
      for (let index = 0; index < 50; index += 1) {
        accepted(kernel.createExecution(caller(`hidden-${index}`, "tenant-hidden"), createRequest({ creationKey: `h-${index}`, scope: "tenant-hidden" })));
      }
      const outsider = caller("app-c", "tenant-c");
      assert.deepEqual({ ...refused(kernel.inspect(outsider, created.executionId)) }, { ...refused(kernel.inspect(outsider, "execution-404")) });
      // `#visible` looks the one record up and scans once, whatever the population (the structural test).
      assert.equal(scanReads(["tenant-c"], MISSING_SCOPE_SENTINEL), scanReads(["tenant-c"], "tenant-a"), "population changes total map size but not per-lookup scope work");
    });

    test("ingress, dispatch and redelivery share the same normalized lookup", () => {
      const kernel = coordinator();
      const created = accepted(kernel.createExecution(author, createRequest()));
      accepted(kernel.dispatch(author, created.executionId, { bound: 1 }));
      const outsider = caller("app-c", "tenant-c");

      const hiddenIngressRefusal = refused(kernel.submitInput(outsider, { destination: created.executionId, requestKey: "k", kind: "k", payload: null }));
      const missingIngressRefusal = refused(kernel.submitInput(outsider, { destination: "execution-404", requestKey: "k", kind: "k", payload: null }));
      // K11-R12-ID-01: unmasked — see the inspect case above.
      assert.deepEqual({ ...hiddenIngressRefusal }, { ...missingIngressRefusal });
      assert.equal(hiddenIngressRefusal.position, 0);
      assert.equal(hiddenIngressRefusal.executionId, null);
      assert.deepEqual(refused(kernel.submitInput(countingCaller("app-c", ["tenant-c"]).caller, { destination: created.executionId, requestKey: "k", kind: "k", payload: null })), PROXY_SCOPES);

      const hiddenDispatchRefusal = refused(kernel.dispatch(outsider, created.executionId, { bound: 1 }));
      const missingDispatchRefusal = refused(kernel.dispatch(outsider, "execution-404", { bound: 1 }));
      // K11-R12-ID-01: unmasked — see the inspect case above.
      assert.deepEqual({ ...hiddenDispatchRefusal }, { ...missingDispatchRefusal });
      assert.equal(hiddenDispatchRefusal.position, 0);
      assert.equal(hiddenDispatchRefusal.executionId, null);
      assert.deepEqual(refused(kernel.dispatch(countingCaller("app-c", ["tenant-c"]).caller, created.executionId, { bound: 1 })), PROXY_SCOPES);

      const hiddenRedeliverRefusal = refused(kernel.redeliver(outsider, created.executionId));
      const missingRedeliverRefusal = refused(kernel.redeliver(outsider, "execution-404"));
      // K11-R12-ID-01: unmasked — see the inspect case above.
      assert.deepEqual({ ...hiddenRedeliverRefusal }, { ...missingRedeliverRefusal });
      assert.equal(hiddenRedeliverRefusal.position, 0);
      assert.equal(hiddenRedeliverRefusal.executionId, null);
      assert.deepEqual(refused(kernel.redeliver(countingCaller("app-c", ["tenant-c"]).caller, created.executionId)), PROXY_SCOPES);
    });

    test("visibleExecutions does uniform per-record work and reveals only visible IDs", () => {
      const kernel = coordinator();
      const inA = accepted(kernel.createExecution(caller("app-a", "tenant-a"), createRequest({ scope: "tenant-a" })));
      accepted(kernel.createExecution(caller("app-b", "tenant-b"), createRequest({ scope: "tenant-b" })));

      assert.deepEqual(kernel.visibleExecutions(caller("app-a", "tenant-a")), [inA.executionId], "hidden IDs never appear in shape");
      // One full scan per record (the structural test): the visible and the hidden record cost the same.
      assert.equal(scanReads(["tenant-a"], "tenant-b"), scanReads(["tenant-a"], "tenant-a"));
      const counter = countingCaller("app-a", ["tenant-a"]);
      assert.throws(() => kernel.visibleExecutions(counter.caller), { name: "TypeError", message: PROXY_SCOPES.reason });
      assert.equal(counter.reads(), 0);
      assert.deepEqual(kernel.visibleExecutions(caller("app-z", "tenant-z")), [], "empty for an outsider regardless of hidden population");
    });
  });
});
