/**
 * HOST-INPUT-01: counting host values for the refusal rows (`host-input-cases.json`'s "counting" fixture).
 *
 * A counting Proxy defines every trap, counts each call and forwards it to `Reflect`; a counting accessor
 * counts each call of its getter or setter. A row's `reads` is the counter after the call, so `reads=0`
 * says that the Kernel ran none of them.
 */

export interface Counter {
  reads: number;
}

export const counter = (): Counter => ({ reads: 0 });

/** A Proxy over `target` whose every trap counts, then forwards. */
export function countingProxy<T extends object>(target: T, count: Counter): T {
  const handler: ProxyHandler<T> = {
    getPrototypeOf: (t) => (count.reads++, Reflect.getPrototypeOf(t)),
    setPrototypeOf: (t, proto) => (count.reads++, Reflect.setPrototypeOf(t, proto)),
    isExtensible: (t) => (count.reads++, Reflect.isExtensible(t)),
    preventExtensions: (t) => (count.reads++, Reflect.preventExtensions(t)),
    getOwnPropertyDescriptor: (t, key) => (count.reads++, Reflect.getOwnPropertyDescriptor(t, key)),
    defineProperty: (t, key, descriptor) => (count.reads++, Reflect.defineProperty(t, key, descriptor)),
    has: (t, key) => (count.reads++, Reflect.has(t, key)),
    get: (t, key, receiver) => (count.reads++, Reflect.get(t, key, receiver)),
    set: (t, key, value, receiver) => (count.reads++, Reflect.set(t, key, value, receiver)),
    deleteProperty: (t, key) => (count.reads++, Reflect.deleteProperty(t, key)),
    ownKeys: (t) => (count.reads++, Reflect.ownKeys(t)),
    apply: (t, self, args) => (count.reads++, Reflect.apply(t as (...items: unknown[]) => unknown, self, args)),
    construct: (t, args, target) => (count.reads++, Reflect.construct(t as new (...items: unknown[]) => object, args, target)),
  };
  return new Proxy(target, handler);
}

/** Defines `key` on `holder` as a counting getter that returns `value`. */
export function countingGetter<T extends object>(holder: T, key: PropertyKey, value: unknown, count: Counter): T {
  Object.defineProperty(holder, key, {
    get: () => {
      count.reads++;
      return value;
    },
    enumerable: true,
    configurable: true,
  });
  return holder;
}

/** Defines `key` on `holder` as a counting setter with no getter. */
export function countingSetter<T extends object>(holder: T, key: PropertyKey, count: Counter): T {
  Object.defineProperty(holder, key, {
    set: () => {
      count.reads++;
    },
    enumerable: true,
    configurable: true,
  });
  return holder;
}
