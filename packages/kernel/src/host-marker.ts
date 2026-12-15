/**
 * HOST-INPUT-01: the scalar markers of the entry copy (`host-input.ts`, design 01 §8.2).
 *
 * A scalar position of a host input keeps a primitive as is; an object or a function becomes a frozen marker
 * that owns what it was and its `typeof`, so a consumer can name what the host passed without reading the
 * value again. The markers sit in this module, apart from the copier, because the identity-text helpers of
 * `envelope.ts` name them, and that codec closure (`tests/canonical-intrinsics.ts`, B1-4) admits only
 * dependencies that use load-time intrinsics.
 *
 * Only load-time references are used: `Object.getPrototypeOf`, `Array.isArray`, `Object.freeze`,
 * `Object.create`, `Object.setPrototypeOf` and `util.types.isProxy` (through `canonical-bytes.ts`).
 */

import { isProxyValue } from "./canonical-bytes.ts";

const PrimordialGetPrototypeOf = Object.getPrototypeOf;
const PrimordialArrayIsArray = Array.isArray;
const PrimordialObjectFreeze = Object.freeze;
const PrimordialObjectCreate = Object.create;
const PrimordialObjectSetPrototypeOf = Object.setPrototypeOf;

/** Whether a value may hold members: an object or a function. */
const isHolder = (value: unknown): value is object => (typeof value === "object" && value !== null) || typeof value === "function";

/** What a scalar position held, as the consumers that describe it need it. */
export interface ScalarMarker {
  readonly received: string;
  readonly type: string;
}

/**
 * The prototype every marker has, and nothing else: frozen, null-prototype and never exported, so no value
 * a host builds can carry it. A marker is identified by it, which keeps this module and `host-input.ts` free of mutable state.
 */
const MARKER_PROTOTYPE: object = PrimordialObjectFreeze(PrimordialObjectCreate(null) as object);

/**
 * A scalar position: a primitive as is; an object or a function becomes a frozen marker that owns what it
 * was (`a Proxy`, `array` or its `typeof`) and its `typeof`. No member of the value is read.
 */
export const scalar = (value: unknown): unknown => {
  if (!isHolder(value)) return value;
  const marker: ScalarMarker = PrimordialObjectSetPrototypeOf(
    { received: isProxyValue(value) ? "a Proxy" : PrimordialArrayIsArray(value) ? "array" : typeof value, type: typeof value },
    MARKER_PROTOTYPE,
  );
  return PrimordialObjectFreeze(marker);
};

/**
 * The marker `value` is, or `null`. Consumers also pass Runtime-owned values here (an Outcome's fields), so a
 * Proxy is answered `null` before its prototype is asked, and `Object.getPrototypeOf` of any other object
 * runs no code.
 */
const markerOf = (value: unknown): ScalarMarker | null =>
  isHolder(value) && !isProxyValue(value) && PrimordialGetPrototypeOf(value) === MARKER_PROTOTYPE ? (value as ScalarMarker) : null;

/** How a consumer names a received non-text value: a marker's description, or `null` for any other value. */
export const markedReceived = (value: unknown): string | null => {
  const marker = markerOf(value);
  return marker === null ? null : marker.received;
};

/** `typeof` the value a scalar position held, seeing through its marker. */
export const receivedType = (value: unknown): string => {
  const marker = markerOf(value);
  return marker === null ? typeof value : marker.type;
};
