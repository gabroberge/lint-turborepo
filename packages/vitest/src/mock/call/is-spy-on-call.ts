import type { ESTree } from "@oxlint/plugins";

import { isViOrJestMethodCall } from "./is-vi-or-jest-method-call";

/** `vi.spyOn(...)` or `jest.spyOn(...)`, with the limits of `isViOrJestMethodCall`. */
export function isSpyOnCall(node: ESTree.CallExpression): boolean {
	return isViOrJestMethodCall(node, "spyOn");
}
