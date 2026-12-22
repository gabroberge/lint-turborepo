import type { ESTree, SourceCode } from "@oxlint/plugins";

import { variableInScope } from "../scope/variable-in-scope";

/**
 * The type the variable or parameter `identifier` refers to, where it is
 * written, is annotated with. `null` for a binding without an annotation of
 * its own, such as a destructured name, and for anything else the name may
 * refer to: an import, a function, a class, an undeclared name.
 */
export function variableAnnotation(
	sourceCode: SourceCode,
	identifier: ESTree.IdentifierReference
): ESTree.TSType | null {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable?.defs.length !== 1) {
		return null;
	}

	const [definition] = variable.defs;
	if (definition?.type !== "Variable" && definition?.type !== "Parameter") {
		return null;
	}

	return definition.name.typeAnnotation?.typeAnnotation ?? null;
}
