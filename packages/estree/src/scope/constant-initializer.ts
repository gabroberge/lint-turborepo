import type { ESTree, SourceCode } from "@oxlint/plugins";

import { endOf } from "../range/end-of";
import { startOf } from "../range/start-of";
import { variableInScope } from "./variable-in-scope";

/**
 * The initializer of the `const` that `identifier` refers to where it is
 * written, when that `const` binds a plain name and is declared before the
 * identifier in the same file. `null` for anything else: an import, `let`, a
 * parameter, a destructured name, `declare const`, or a `const` declared
 * later. Following initializers therefore always moves up the file and ends.
 */
export function constantInitializer(
	sourceCode: SourceCode,
	identifier: ESTree.IdentifierReference
): ESTree.Expression | null {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable?.defs.length !== 1) {
		return null;
	}

	const [definition] = variable.defs;
	if (definition?.type !== "Variable" || definition.parent?.type !== "VariableDeclaration") {
		return null;
	}

	const declarator = definition.node;
	if (
		definition.parent.kind !== "const" ||
		declarator.type !== "VariableDeclarator" ||
		declarator.id.type !== "Identifier"
	) {
		return null;
	}

	if (endOf(declarator) > startOf(identifier)) {
		return null;
	}

	return declarator.init;
}
