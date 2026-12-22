import type { Declaration, Node, Symbol as TsSymbol } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * Whether the symbol is a property or a variable that can be assigned
 * again: each of its declarations is a field, a property of an interface or
 * of an object literal, or a variable, and none is `readonly`, `const` or
 * written in a const context. A method, an accessor, an enum member, a
 * function and a class are not.
 */
export function isMutableProperty(ts: TypeScript, symbol: Pick<TsSymbol, "declarations">): boolean {
	const declarations = symbol.declarations ?? [];

	return declarations.length > 0 && declarations.every((declaration) => isMutableDeclaration(ts, declaration));
}

/** Whether an object or array literal is written in a const context, such as `{ … } as const`, at any depth. */
function isInConstContext(ts: TypeScript, literal: Node): boolean {
	const { parent } = literal;

	if (ts.isAsExpression(parent) || ts.isTypeAssertionExpression(parent)) {
		return ts.isConstTypeReference(parent.type);
	}

	if (ts.isParenthesizedExpression(parent) || ts.isSatisfiesExpression(parent)) {
		return isInConstContext(ts, parent);
	}

	if (ts.isArrayLiteralExpression(parent)) {
		return isInConstContext(ts, parent);
	}

	if (ts.isPropertyAssignment(parent)) {
		return isInConstContext(ts, parent.parent);
	}

	return false;
}

/** Whether the declaration is that of a property or a variable that can be assigned again. */
function isMutableDeclaration(ts: TypeScript, declaration: Declaration): boolean {
	if (ts.isPropertyAssignment(declaration) || ts.isShorthandPropertyAssignment(declaration)) {
		return !isInConstContext(ts, declaration.parent);
	}

	if (ts.isVariableDeclaration(declaration)) {
		return (ts.getCombinedNodeFlags(declaration) & ts.NodeFlags.Constant) === 0;
	}

	if (ts.isPropertyDeclaration(declaration) || ts.isPropertySignature(declaration) || ts.isParameter(declaration)) {
		return (ts.getCombinedModifierFlags(declaration) & ts.ModifierFlags.Readonly) === 0;
	}

	return false;
}
