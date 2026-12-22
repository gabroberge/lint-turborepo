import type { AST } from "@angular/compiler";
import { ASTWithSource, ParenthesizedExpression } from "@angular/compiler";

/**
 * The expression a template expression stands for once its source wrapper
 * and its parentheses are set aside: `(count)` is `count`. Angular gives a
 * type to the expression itself, not to the parentheses around it.
 */
export function unwrapTemplateExpression(expression: AST): AST {
	if (hasSource(expression)) {
		return unwrapTemplateExpression(expression.ast);
	}

	if (isParenthesized(expression)) {
		return unwrapTemplateExpression(expression.expression);
	}

	return expression;
}

function hasSource(expression: AST): expression is ASTWithSource {
	return expression instanceof ASTWithSource;
}

function isParenthesized(expression: AST): expression is ParenthesizedExpression {
	return expression instanceof ParenthesizedExpression;
}
