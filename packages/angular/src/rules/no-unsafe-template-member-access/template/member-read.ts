import type { AST } from "@angular/compiler";
import { KeyedRead, PropertyRead, SafeKeyedRead, SafePropertyRead } from "@angular/compiler";

/** A read of a member of a value: `a.b`, `a?.b`, `a[b]` or `a?.[b]`. */
export type MemberRead = KeyedRead | PropertyRead | SafeKeyedRead | SafePropertyRead;

/** Whether the expression reads a member of a value. */
export function isMemberRead(expression: AST): expression is MemberRead {
	return (
		expression instanceof PropertyRead ||
		expression instanceof SafePropertyRead ||
		expression instanceof KeyedRead ||
		expression instanceof SafeKeyedRead
	);
}
