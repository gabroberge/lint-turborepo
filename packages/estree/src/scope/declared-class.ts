import type { ESTree, SourceCode } from "@oxlint/plugins";

import { variableInScope } from "./variable-in-scope";

/**
 * The class of the file a name refers to where it is written: the one class
 * that binds the name. `null` for any other binding: an import, a variable
 * that holds a class, a function, a name declared more than once, an
 * undeclared name.
 *
 * Resolves the name in scope: call it while visiting.
 */
export function declaredClass(sourceCode: SourceCode, identifier: ESTree.IdentifierReference): ESTree.Class | null {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable?.defs.length !== 1) {
		return null;
	}

	const [definition] = variable.defs;
	if (definition?.type !== "ClassName") {
		return null;
	}

	const { node } = definition;
	if (node.type !== "ClassDeclaration" && node.type !== "ClassExpression") {
		return null;
	}

	return node;
}
