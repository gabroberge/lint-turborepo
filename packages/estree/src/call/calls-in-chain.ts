import type { ESTree } from "@oxlint/plugins";

import { unwrapAwaitedExpression } from "../unwrap/unwrap-awaited-expression";

/**
 * The calls of a method chain, outermost first: `a.b().c()` gives `c()` then
 * `b()`. The walk follows each call's member object, through transparent
 * wrappers and `await`, and stops at the first node that is not a call.
 */
export function callsInChain(expression: ESTree.Expression): ESTree.CallExpression[] {
	const calls: ESTree.CallExpression[] = [];
	let current: ESTree.Node = unwrapAwaitedExpression(expression);

	while (current.type === "CallExpression") {
		calls.push(current);

		const callee: ESTree.Node = unwrapAwaitedExpression(current.callee);
		if (callee.type !== "MemberExpression") {
			break;
		}

		current = unwrapAwaitedExpression(callee.object);
	}

	return calls;
}
