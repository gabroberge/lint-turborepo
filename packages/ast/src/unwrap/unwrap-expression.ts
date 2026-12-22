import type { Expression } from "typescript";

import type { TypeScript } from "../typescript";

/** The expression inside its parentheses, type assertions, `as`, `satisfies` and non-null wrappers. */
export function unwrapExpression(ts: TypeScript, expression: Expression): Expression {
	let current = expression;

	while (
		ts.isAsExpression(current) ||
		ts.isNonNullExpression(current) ||
		ts.isParenthesizedExpression(current) ||
		ts.isSatisfiesExpression(current) ||
		ts.isTypeAssertionExpression(current)
	) {
		current = current.expression;
	}

	return current;
}
