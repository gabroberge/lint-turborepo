import type { ESTree } from "@oxlint/plugins";

import { unwrapExpression } from "../unwrap/unwrap-expression";

/**
 * The node a callee starts from, past member access, nested calls, and
 * transparent wrappers: `service` for `service.run`, `service(x).run`, or
 * `(service)`. A computed member is walked like any other.
 */
export function rootCallee(callee: ESTree.Expression): ESTree.Expression;
export function rootCallee(callee: ESTree.Node): ESTree.Node;
export function rootCallee(callee: ESTree.Node): ESTree.Node {
	let current: ESTree.Node = callee;

	for (;;) {
		current = unwrapExpression(current);

		if (current.type === "MemberExpression") {
			current = current.object;
			continue;
		}

		if (current.type === "CallExpression") {
			current = current.callee;
			continue;
		}

		break;
	}

	return current;
}
