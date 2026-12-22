import { isInlineFunction } from "@gabroberge/oxlint-estree";
import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * The `X` of a `forwardRef(() => X)` call: what its only argument, a function
 * written in place, returns as its expression body or as its single `return`
 * statement. `null` for any other arguments or callback. The callee is not
 * read.
 */
export function forwardedExpression(call: ESTree.CallExpression): ESTree.Expression | null {
	const [callback] = call.arguments;
	if (call.arguments.length !== 1 || !isInlineFunction(callback)) {
		return null;
	}

	return returnedExpression(callback);
}

function returnedExpression(callback: FunctionNode): ESTree.Expression | null {
	const body = callback.body;
	if (body === null) {
		return null;
	}

	if (body.type !== "BlockStatement") {
		return body;
	}

	const [statement] = body.body;
	if (body.body.length !== 1 || statement?.type !== "ReturnStatement") {
		return null;
	}

	return statement.argument;
}
