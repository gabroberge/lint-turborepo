import type { ESTree } from "@oxlint/plugins";

import { nonComputedMemberName } from "../name/non-computed-member-name";
import { unwrapExpression } from "../unwrap/unwrap-expression";

/**
 * The name a call is made by: the function of `run()`, the method of
 * `service.run()` or `service?.run()`, through transparent wrappers around
 * the callee. `null` for a computed member, a private name and any other
 * callee, such as the result of another call.
 */
export function calledName(call: ESTree.CallExpression): string | null {
	const callee = unwrapExpression(call.callee);
	if (callee.type === "Identifier") {
		return callee.name;
	}

	if (callee.type === "MemberExpression") {
		return nonComputedMemberName(callee);
	}

	return null;
}
