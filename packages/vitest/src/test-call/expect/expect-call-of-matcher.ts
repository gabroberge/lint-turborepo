import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isExpectCallee } from "./is-expect-callee";

/**
 * The `expect(...)` call a matcher call applies to, through any member chain
 * such as `.not`, `.resolves`, or `.rejects`: `expect(value).not.toBe(1)`
 * gives `expect(value)`. `expect.soft(...)`, `expect.assertions(...)`, and a
 * chain broken by another call give `null`.
 */
export function expectCallOfMatcher(matcherCall: ESTree.CallExpression): ESTree.CallExpression | null {
	return expectCallBelow(matcherCall.callee);
}

function expectCallBelow(node: ESTree.Node): ESTree.CallExpression | null {
	const current = unwrapExpression(node);
	if (current.type === "MemberExpression") {
		return expectCallBelow(current.object);
	}

	if (current.type === "CallExpression" && isExpectCallee(current.callee)) {
		return current;
	}

	return null;
}
