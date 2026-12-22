import type { AST } from "@angular/compiler";
import {
	ArrowFunction,
	Binary,
	Conditional,
	LiteralArray,
	LiteralMap,
	ParenthesizedExpression
} from "@angular/compiler";

import type { NewIdentity } from "./new-identity";

/**
 * The values of an expression that are a new object, array or function each
 * time it is evaluated: the expression itself when it is an object literal,
 * an array literal or an arrow function, and such a value that it may give
 * through parentheses, either branch of a ternary, the right operand of an
 * `&&` and either operand of an `||` or a `??`. A literal that is only part
 * of the expression, as in `{ a: 1 }.a`, is not one.
 */
export function newIdentities(expression: AST): NewIdentity[] {
	if (expression instanceof ParenthesizedExpression) {
		return newIdentities(expression.expression);
	}

	if (expression instanceof Conditional) {
		return [...newIdentities(expression.trueExp), ...newIdentities(expression.falseExp)];
	}

	if (expression instanceof Binary) {
		return binaryIdentities(expression);
	}

	const span = { end: expression.sourceSpan.end, start: expression.sourceSpan.start };

	if (expression instanceof LiteralMap) {
		return [{ kind: "object literal", span }];
	}

	if (expression instanceof LiteralArray) {
		return [{ kind: "array literal", span }];
	}

	if (expression instanceof ArrowFunction) {
		return [{ kind: "arrow function", span }];
	}

	return [];
}

function binaryIdentities(expression: Binary): NewIdentity[] {
	if (expression.operation === "&&") {
		return newIdentities(expression.right);
	}

	if (expression.operation === "||" || expression.operation === "??") {
		return [...newIdentities(expression.left), ...newIdentities(expression.right)];
	}

	return [];
}
