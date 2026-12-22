import type { AST } from "@angular/compiler";
import { ParenthesizedExpression } from "@angular/compiler";

/** The expression that the parentheses around `expression` hold, however deep: Angular gives no type to the group itself. */
export function unparenthesized(expression: AST): AST {
	if (expression instanceof ParenthesizedExpression) {
		return unparenthesized(expression.expression);
	}

	return expression;
}
