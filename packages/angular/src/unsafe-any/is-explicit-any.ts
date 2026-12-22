import type { AST } from "@angular/compiler";
import {
	Call,
	ImplicitReceiver,
	KeyedRead,
	NonNullAssert,
	ParenthesizedExpression,
	PropertyRead,
	SafeCall,
	SafeKeyedRead,
	SafePropertyRead,
	TaggedTemplateLiteral
} from "@angular/compiler";

/**
 * Whether the expression is `$any(…)`, the opt-out of a template, or is read
 * from one through members, calls and non-null assertions: the `any` it has
 * is the one the template wrote.
 */
export function isExplicitAny(expression: AST): boolean {
	if (isAnyCast(expression)) {
		return true;
	}

	if (expression instanceof ParenthesizedExpression || expression instanceof NonNullAssert) {
		return isExplicitAny(expression.expression);
	}

	if (
		expression instanceof PropertyRead ||
		expression instanceof SafePropertyRead ||
		expression instanceof KeyedRead ||
		expression instanceof SafeKeyedRead ||
		expression instanceof Call ||
		expression instanceof SafeCall
	) {
		return isExplicitAny(expression.receiver);
	}

	if (expression instanceof TaggedTemplateLiteral) {
		return isExplicitAny(expression.tag);
	}

	return false;
}

function isAnyCast(expression: AST): boolean {
	return (
		expression instanceof Call &&
		expression.receiver instanceof PropertyRead &&
		expression.receiver.name === "$any" &&
		expression.receiver.receiver instanceof ImplicitReceiver
	);
}
