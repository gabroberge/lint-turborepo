import type { Expression, FunctionLikeDeclaration, Node } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * What a function returns, in source order: the expression body of an arrow,
 * or the expression of each `return` of its own body, with `null` for a bare
 * `return`. The returns of nested functions are not its own. A function
 * without a body returns nothing.
 */
export function returnedExpressions(ts: TypeScript, fn: FunctionLikeDeclaration): (Expression | null)[] {
	const { body } = fn;
	if (body === undefined) {
		return [];
	}

	if (!ts.isBlock(body)) {
		return [body];
	}

	const returned: (Expression | null)[] = [];
	const visit = (node: Node): void => {
		if (ts.isFunctionLike(node)) {
			return;
		}

		if (ts.isReturnStatement(node)) {
			returned.push(node.expression ?? null);

			return;
		}

		ts.forEachChild(node, visit);
	};

	ts.forEachChild(body, visit);

	return returned;
}
