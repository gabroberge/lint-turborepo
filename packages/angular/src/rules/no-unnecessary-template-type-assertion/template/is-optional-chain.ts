import type { AST } from "@angular/compiler";
import {
	Call,
	KeyedRead,
	NonNullAssert,
	ParenthesizedExpression,
	PropertyRead,
	SafeCall,
	SafeKeyedRead,
	SafePropertyRead
} from "@angular/compiler";

/**
 * Whether an expression reads through a safe access, `?.`, `?.[…]` or
 * `?.(…)`: it is then `undefined` when the access short-circuits, which the
 * type Angular gives the member it reads does not say.
 */
export function isOptionalChain(ast: AST): boolean {
	if (ast instanceof SafePropertyRead || ast instanceof SafeKeyedRead || ast instanceof SafeCall) {
		return true;
	}

	if (ast instanceof PropertyRead || ast instanceof KeyedRead || ast instanceof Call) {
		return isOptionalChain(ast.receiver);
	}

	if (ast instanceof NonNullAssert || ast instanceof ParenthesizedExpression) {
		return isOptionalChain(ast.expression);
	}

	return false;
}
