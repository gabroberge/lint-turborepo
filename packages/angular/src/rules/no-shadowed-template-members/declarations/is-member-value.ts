import type { AST } from "@angular/compiler";
import { ASTWithSource, Call, ImplicitReceiver, PropertyRead, ThisReceiver } from "@angular/compiler";

/**
 * Whether `value` is exactly a read of the component member `name`, or a
 * call of it without arguments, as a signal is read.
 */
export function isMemberValue(value: AST, name: string): boolean {
	if (value instanceof ASTWithSource) {
		return isMemberValue(value.ast as AST, name);
	}

	if (value instanceof Call) {
		return value.args.length === 0 && isMemberRead(value.receiver, name);
	}

	return isMemberRead(value, name);
}

function isMemberRead(ast: AST, name: string): boolean {
	return (
		ast instanceof PropertyRead &&
		ast.name === name &&
		(ast.receiver instanceof ImplicitReceiver || ast.receiver instanceof ThisReceiver)
	);
}
