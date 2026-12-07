import { identifierName, unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isViOrJestIdentifier } from "./is-vi-or-jest-identifier";

/**
 * `vi.method(...)` or `jest.method(...)`, including optional and awaited
 * callees. Computed access such as `vi["spyOn"]` is not recognized.
 */
export function isViOrJestMethodCall(
	node: ESTree.CallExpression,
	method: "fn" | "resetAllMocks" | "restoreAllMocks" | "spyOn"
): boolean {
	const callee = unwrapAwaitedExpression(node.callee);
	return (
		callee.type === "MemberExpression" &&
		!callee.computed &&
		isViOrJestIdentifier(callee.object) &&
		identifierName(callee.property) === method
	);
}
