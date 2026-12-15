/**
 * HOST-INPUT-01 round 2 (review 01 HI-R01-03; rows R2-rule-tdz and R2-inspect-tdz): a module namespace object
 * whose one export, `namespace`, stays in its temporal dead zone. The module imports its own namespace,
 * then stops by throwing before the binding's declaration runs; the error carries the namespace. Every
 * descriptor query of `namespace` then throws ReferenceError, and the binding is never initialized. Nothing
 * here writes a global.
 */

import * as self from "./host-input-tdz.ts";

throw Object.assign(new Error("host-input-tdz stops before its binding is initialized"), { held: self });

// biome-ignore lint/correctness/noUnreachable: the binding must never be initialized.
export const namespace = "never";
