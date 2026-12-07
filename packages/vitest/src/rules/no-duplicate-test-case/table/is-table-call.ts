import type { ESTree } from "@oxlint/plugins";

import { describeFunctionName, testFunctionName } from "../../../test-call";

/** `it` / `test` / `describe`, with any recognized modifiers, called through `.each` or `.for`. */
export function isTableCall(node: ESTree.CallExpression): boolean {
	const callee = node.callee;
	if (callee.type !== "MemberExpression" || callee.computed || callee.property.type !== "Identifier") {
		return false;
	}

	if (callee.property.name !== "each" && callee.property.name !== "for") {
		return false;
	}

	return testFunctionName(callee) !== null || describeFunctionName(callee) !== null;
}
