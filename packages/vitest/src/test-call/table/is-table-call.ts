import { nonComputedMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { describeFunctionName } from "../describe/describe-function-name";
import { testFunctionName } from "../test/test-function-name";

/**
 * `it` / `test` / `describe`, with any recognized modifiers, called through
 * `.each` or `.for`: the call whose first argument is the table.
 * Computed access (`it["each"]`) is not recognized.
 */
export function isTableCall(node: ESTree.CallExpression): boolean {
	const callee = node.callee;
	if (callee.type !== "MemberExpression") {
		return false;
	}

	const modifier = nonComputedMemberName(callee);
	if (modifier !== "each" && modifier !== "for") {
		return false;
	}

	return testFunctionName(callee) !== null || describeFunctionName(callee) !== null;
}
