import { isParameterOf, returnedExpressions, rootCallee, unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

/**
 * The values a handler returns for Nest to send, in source order. Left out:
 * a bare `return`, the returns of nested functions, and a call that starts
 * from one of the handler's `parameters`, such as `res.status(200).json(body)`
 * or `next()`, awaited or not, which sends the response or passes the request
 * on. A conditional expression is such a call when both its branches are.
 */
export function ignoredValues(
	sourceCode: SourceCode,
	handler: ESTree.Function,
	parameters: readonly string[]
): ESTree.Expression[] {
	return returnedExpressions(handler).flatMap((value) => {
		if (value === null || startsFromParameter(sourceCode, handler, parameters, value)) {
			return [];
		}

		return [value];
	});
}

function startsFromParameter(
	sourceCode: SourceCode,
	handler: ESTree.Function,
	parameters: readonly string[],
	value: ESTree.Expression
): boolean {
	const expression = unwrapAwaitedExpression(value);

	if (expression.type === "ConditionalExpression") {
		return (
			startsFromParameter(sourceCode, handler, parameters, expression.consequent) &&
			startsFromParameter(sourceCode, handler, parameters, expression.alternate)
		);
	}

	if (expression.type !== "CallExpression") {
		return false;
	}

	const root = rootCallee(expression.callee);

	return root.type === "Identifier" && parameters.includes(root.name) && isParameterOf(sourceCode, root, handler);
}
