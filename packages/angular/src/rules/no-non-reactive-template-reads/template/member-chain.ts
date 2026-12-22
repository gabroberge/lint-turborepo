import type { AST } from "@angular/compiler";
import {
	ImplicitReceiver,
	NonNullAssert,
	ParenthesizedExpression,
	PropertyRead,
	SafePropertyRead,
	ThisReceiver
} from "@angular/compiler";

export type MemberRead = PropertyRead | SafePropertyRead;

/**
 * The reads that lead from the component to a property read, the read
 * itself last: `state`, `state.user` and `state.user.name` for
 * `state.user.name`. `null` when the read is reached through anything but
 * property reads, such as a call, a keyed read or a pipe: its value does
 * not come from the component alone.
 */
export function memberChain(read: MemberRead): MemberRead[] | null {
	const receiver = unwrapped(read.receiver);

	if (receiver instanceof ImplicitReceiver || receiver instanceof ThisReceiver) {
		return [read];
	}

	if (receiver instanceof PropertyRead || receiver instanceof SafePropertyRead) {
		const chain = memberChain(receiver);
		if (chain === null) {
			return null;
		}

		return [...chain, read];
	}

	return null;
}

/** The expression that a non-null assertion or parentheses wrap, or the expression itself. */
function unwrapped(expression: AST): AST {
	if (expression instanceof NonNullAssert || expression instanceof ParenthesizedExpression) {
		return unwrapped(expression.expression);
	}

	return expression;
}
