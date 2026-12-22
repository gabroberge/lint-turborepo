import type { AST } from "@angular/compiler";
import {
	ImplicitReceiver,
	KeyedRead,
	LiteralPrimitive,
	PropertyRead,
	SafeKeyedRead,
	SafePropertyRead
} from "@angular/compiler";

import { unparenthesized } from "../../../workspace";

/**
 * Whether two expressions read the same value the same way: the same
 * literal, or the same chain of property and keyed reads from the component
 * or a template variable, with the same keys, through parentheses. A call, a
 * pipe or any other expression is never the same read, since it may give
 * another value each time.
 */
export function sameRead(left: AST, right: AST): boolean {
	const first = unparenthesized(left);
	const second = unparenthesized(right);

	if (first.constructor !== second.constructor) {
		return false;
	}

	if (first instanceof ImplicitReceiver) {
		return true;
	}

	if (first instanceof LiteralPrimitive && second instanceof LiteralPrimitive) {
		return first.value === second.value;
	}

	return sameMemberRead(first, second);
}

function isKeyedRead(expression: AST): expression is KeyedRead | SafeKeyedRead {
	return expression instanceof KeyedRead || expression instanceof SafeKeyedRead;
}

function isPropertyRead(expression: AST): expression is PropertyRead | SafePropertyRead {
	return expression instanceof PropertyRead || expression instanceof SafePropertyRead;
}

/** Whether two expressions are property reads of the same name, or keyed reads of the same key, from the same receiver. */
function sameMemberRead(left: AST, right: AST): boolean {
	if (isPropertyRead(left) && isPropertyRead(right)) {
		return left.name === right.name && sameRead(left.receiver, right.receiver);
	}

	if (isKeyedRead(left) && isKeyedRead(right)) {
		return sameRead(left.key, right.key) && sameRead(left.receiver, right.receiver);
	}

	return false;
}
