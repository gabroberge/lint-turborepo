import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { FunctionNode } from "../function/function-node";
import { isFunctionNode } from "../function/is-function-node";
import { unwrapExpression } from "../unwrap/unwrap-expression";
import { variableInScope } from "./variable-in-scope";

/**
 * The function of the file a name refers to where it is written: a function
 * declaration with a body, or the function a `const` is initialized with,
 * through transparent wrappers. `null` for any other binding: an import, a
 * `let`, a parameter, a class, an overloaded or ambient function, a name
 * declared more than once, an undeclared name.
 *
 * Resolves the name in scope: call it while visiting.
 */
export function declaredFunction(sourceCode: SourceCode, identifier: ESTree.IdentifierReference): FunctionNode | null {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable?.defs.length !== 1) {
		return null;
	}

	const [definition] = variable.defs;
	if (definition?.type === "FunctionName") {
		return functionWithBody(definition.node);
	}

	if (definition?.type !== "Variable" || definition.parent?.type !== "VariableDeclaration") {
		return null;
	}

	const declarator = definition.node;
	if (definition.parent.kind !== "const" || declarator.type !== "VariableDeclarator" || declarator.init === null) {
		return null;
	}

	return functionWithBody(unwrapExpression(declarator.init));
}

function functionWithBody(node: ESTree.Node): FunctionNode | null {
	if (!isFunctionNode(node) || node.body === null) {
		return null;
	}

	return node;
}
