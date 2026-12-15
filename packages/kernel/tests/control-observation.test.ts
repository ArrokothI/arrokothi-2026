/**
 * TOOLS-02 ports of the five review-04 control request getter schedules.
 *
 * HOST-INPUT-01 (design 01 §4): the entry copy refuses the control request's getter before it runs, so each
 * schedule is now a refusal row (zero reads, nothing recorded) followed by its serial twin: the inner
 * decision runs first, then the outer call with a plain request meets the post-inner state and keeps the
 * review's oracle.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { ExecutionView } from "../src/index.ts";
import { ExecutionCoordinator, accepted, caller, createRequest, outcomeFor, recordingDriver, refused } from "./harness.ts";
import { assertOnlyRefusal } from "./refusal-diagnostics-fixture.ts";

for (const [outer, inner, classification, state, epoch, sends] of [
  ["takeover", "resolve", "no_unresolved_exchange", "READY", null, 1],
  ["takeover", "takeover", "stale_exchange", "RUNNING", 2, 2],
  ["protocol", "takeover", "stale_exchange", "RUNNING", 2, 2],
  ["recover", "resolve", "no_unresolved_exchange", "READY", null, 1],
  ["protocol", "complete", "terminal_destination", "COMPLETED", null, 1],
] as const) {
  test(`control request getter reentry ${outer}/${inner} is refused at entry; the serial twin checks the post-inner state`, () => {
    const who = caller("control-observer"), driver = recordingDriver(), kernel = new ExecutionCoordinator({ driver });
    const executionId = accepted(kernel.createExecution(who, createRequest())).executionId;
    const exchange = accepted(kernel.dispatch(who, executionId, { bound: 1 }));
    const grant = driver.submissions[0]!;
    let reads = 0, afterInner: ExecutionView | undefined;
    const runInner = (): void => {
      if (inner === "takeover") accepted(kernel.requestTakeover(who, executionId, exchange));
      else accepted(kernel.submitOutcome(who, outcomeFor(executionId, exchange, inner === "complete" ? { next: { step: "complete", result: "done" } } : {}), grant));
      afterInner = accepted(kernel.inspect(who, executionId));
    };
    const plain = {
      activationId: exchange.activationId,
      writerEpoch: 1,
      available: { definitionRevisions: ["weekly-report@3"], runtimeContractRevisions: ["runtime-contract@1"], progressCodecs: [] },
    };
    const outerCall = (request: typeof plain) =>
      outer === "takeover" ? kernel.requestTakeover(who, executionId, request)
        : outer === "protocol" ? kernel.reportProtocolFailure(who, executionId, request)
          : kernel.recoverExecution(who, executionId, request);
    // The refusal row: the review's getter, refused before it runs.
    const before = accepted(kernel.inspect(who, executionId));
    const getter = { ...plain };
    Object.defineProperty(getter, "activationId", {
      get() {
        reads++;
        runInner();
        return exchange.activationId;
      },
      enumerable: true,
    });
    const parameter = outer === "protocol" ? "report" : "request";
    assert.deepEqual(refused(outerCall(getter)), { classification: "malformed_value", reason: `host input ${parameter}.activationId is an accessor; the Kernel accepts plain data only`, position: 0, executionId: null });
    assert.equal(reads, 0);
    assert.deepEqual(accepted(kernel.inspect(who, executionId)), before, "nothing is recorded");
    // The serial twin: the inner decision, then the outer call with a plain request.
    runInner();
    const result = outerCall(plain);
    assert.ok(afterInner, "the inner decision completed before the outer call");
    const rejection = refused(result), after = accepted(kernel.inspect(who, executionId));
    assert.equal(rejection.classification, classification);
    assertOnlyRefusal(afterInner, after, rejection);
    assert.equal(after.state, state);
    assert.equal(after.activation?.writerEpoch ?? null, epoch);
    assert.equal(driver.seen.length, sends);
    if (inner === "takeover") accepted(kernel.submitOutcome(who, outcomeFor(executionId, { ...exchange, writerEpoch: 2 }), driver.submissions[1]!));
    else if (inner === "resolve") {
      const next = accepted(kernel.dispatch(who, executionId, { bound: 1 }));
      accepted(kernel.submitOutcome(who, outcomeFor(executionId, next), driver.submissions[1]!));
    }
  });
}
