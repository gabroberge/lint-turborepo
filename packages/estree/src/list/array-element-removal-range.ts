import type { ESTree, SourceCode, Token } from "@oxlint/plugins";

import { endOf } from "../range/end-of";
import { startOf } from "../range/start-of";

/**
 * The text to delete so that `element` leaves its array literal together
 * with one comma. An element followed by another takes the comma after it;
 * the last one takes the comma before it and leaves a trailing comma where
 * it is; the only one leaves empty brackets.
 *
 * The range is read from the tokens around the element, so that a neighbour
 * written in parentheses stays whole. Text between the element and the next
 * one, such as a comment, goes with it.
 *
 * `null` when `element` is no element of an array literal, or is written in
 * parentheses its node does not span.
 */
export function arrayElementRemovalRange(sourceCode: SourceCode, element: ESTree.Node): [number, number] | null {
	const before = sourceCode.getTokenBefore(element);
	const after = sourceCode.getTokenAfter(element);
	if (element.parent?.type !== "ArrayExpression" || before === null || after === null) {
		return null;
	}

	if (!isOneOf(before, "[", ",") || !isOneOf(after, ",", "]")) {
		return null;
	}

	const following = tokenAfterComma(sourceCode, after);
	if (following.value !== "]") {
		return [startOf(element), startOf(following)];
	}

	if (before.value === "[") {
		return [endOf(before), startOf(following)];
	}

	return [endOf(sourceCode.getTokenBefore(before) ?? before), endOf(element)];
}

function isOneOf(token: Token, ...values: string[]): boolean {
	return values.includes(token.value);
}

/** The token after the comma that follows an element, or the closing bracket that follows it without a comma. */
function tokenAfterComma(sourceCode: SourceCode, after: Token): Token {
	if (after.value === "]") {
		return after;
	}

	return sourceCode.getTokenAfter(after) ?? after;
}
