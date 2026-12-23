import type { Expression, Node, TypeChecker } from "typescript";

import { resolvedSymbol } from "../symbol/resolved-symbol";
import type { TypeScript } from "../typescript";

/**
 * The initializer of the `const` that `name` refers to, in whichever file
 * declares it: imports and re-exports are followed. `null` for anything
 * else: `let`, a parameter, a destructured name, a `const` without an
 * initializer, a class, a member of an object.
 */
export function constantInitializer(ts: TypeScript, checker: TypeChecker, name: Node): Expression | null {
	const declaration = resolvedSymbol(ts, checker, name)?.valueDeclaration;
	if (declaration === undefined || !ts.isVariableDeclaration(declaration) || !ts.isIdentifier(declaration.name)) {
		return null;
	}

	if ((ts.getCombinedNodeFlags(declaration) & ts.NodeFlags.Const) === 0) {
		return null;
	}

	return declaration.initializer ?? null;
}
