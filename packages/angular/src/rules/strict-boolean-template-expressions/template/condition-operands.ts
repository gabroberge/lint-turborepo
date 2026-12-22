import type { AST } from "@angular/compiler";
import { ASTWithSource, Binary, ParenthesizedExpression, PrefixNot } from "@angular/compiler";

/**
 * The expressions whose truthiness decides a condition: the condition
 * itself, or both operands of an `&&` or an `||` it is made of, through
 * parentheses. A negation gives none: `!` always makes a boolean, of an
 * operand that is a condition of its own.
 */
export function conditionOperands(condition: AST): AST[] {
	if (hasSource(condition)) {
		return conditionOperands(condition.ast);
	}

	if (condition instanceof ParenthesizedExpression) {
		return conditionOperands(condition.expression);
	}

	if (condition instanceof PrefixNot) {
		return [];
	}

	if (condition instanceof Binary && (condition.operation === "&&" || condition.operation === "||")) {
		return [...conditionOperands(condition.left), ...conditionOperands(condition.right)];
	}

	return [condition];
}

function hasSource(expression: AST): expression is ASTWithSource {
	return expression instanceof ASTWithSource;
}
