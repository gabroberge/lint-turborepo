import { identifierName, unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** `name` in `object.name(...)`. Computed access has no name, as for mock configuration elsewhere. */
export function calledMethodName(call: ESTree.CallExpression): string | null {
	const callee = unwrapAwaitedExpression(call.callee);
	if (callee.type !== "MemberExpression" || callee.computed) {
		return null;
	}

	return identifierName(callee.property);
}
