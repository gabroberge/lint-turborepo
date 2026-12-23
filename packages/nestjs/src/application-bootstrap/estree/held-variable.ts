import { enclosingFunctions, isFunctionNode, parentOf, variableInScope } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode, Variable } from "@oxlint/plugins";

/**
 * The variable a value is stored in when it can be followed: `target` is a
 * plain name bound to one variable declaration, written once, by its
 * initializer or by a single assignment, and declared in the function that
 * holds `anchor`, or at the top of the file when no function does. `null`
 * for anything else: a destructuring pattern, a property, a variable
 * assigned again, an exported one, or one declared outside that function,
 * which other code may read.
 *
 * Resolves the name in scope: call it while visiting.
 */
export function heldVariable(sourceCode: SourceCode, target: ESTree.Node, anchor: ESTree.Node): Variable | null {
	if (target.type !== "Identifier") {
		return null;
	}

	const variable = variableInScope(sourceCode.getScope(target), target.name);
	const [definition] = variable?.defs ?? [];
	if (variable?.defs.length !== 1 || definition?.type !== "Variable") {
		return null;
	}

	if (definition.parent?.parent?.type === "ExportNamedDeclaration") {
		return null;
	}

	const writes = variable.references.filter((reference) => reference.isWrite());
	if (writes.length !== 1 || variable.scope.variableScope.block !== holderOf(anchor)) {
		return null;
	}

	return variable;
}

/** The function `node` is or is in, or the program. */
function holderOf(node: ESTree.Node): ESTree.Node {
	if (isFunctionNode(node)) {
		return node;
	}

	const [holder] = enclosingFunctions(node);
	if (holder !== undefined) {
		return holder;
	}

	let root: ESTree.Node = node;
	let parent = parentOf(root);

	while (parent !== null) {
		root = parent;
		parent = parentOf(root);
	}

	return root;
}
