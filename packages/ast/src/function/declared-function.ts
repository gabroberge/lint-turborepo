import type {
	ArrowFunction,
	Declaration,
	FunctionDeclaration,
	FunctionExpression,
	Node,
	TypeChecker
} from "typescript";

import { resolvedSymbol } from "../symbol/resolved-symbol";
import type { TypeScript } from "../typescript";
import { unwrapExpression } from "../unwrap/unwrap-expression";

/**
 * The function a name refers to, in whichever file declares it: imports and
 * re-exports are followed. It is a function declaration with a body, or the
 * function a `const` is initialized with, through transparent wrappers.
 * `null` for anything else: a function without a body, as in a declaration
 * file, an overloaded function, a `let`, a parameter, a class, a method.
 */
export function declaredFunction(
	ts: TypeScript,
	checker: TypeChecker,
	name: Node
): ArrowFunction | FunctionDeclaration | FunctionExpression | null {
	const declarations = resolvedSymbol(ts, checker, name)?.declarations ?? [];
	const [declaration] = declarations;
	if (declaration === undefined || declarations.length !== 1) {
		return null;
	}

	if (ts.isFunctionDeclaration(declaration)) {
		return declarationWithBody(declaration);
	}

	return constantFunction(ts, declaration);
}

function constantFunction(ts: TypeScript, declaration: Declaration): ArrowFunction | FunctionExpression | null {
	if (!ts.isVariableDeclaration(declaration) || declaration.initializer === undefined) {
		return null;
	}

	if ((ts.getCombinedNodeFlags(declaration) & ts.NodeFlags.Const) === 0) {
		return null;
	}

	const initializer = unwrapExpression(ts, declaration.initializer);
	if (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer)) {
		return initializer;
	}

	return null;
}

function declarationWithBody(declaration: FunctionDeclaration): FunctionDeclaration | null {
	if (declaration.body === undefined) {
		return null;
	}

	return declaration;
}
