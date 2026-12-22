import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { FunctionNode } from "../function/function-node";
import { variableInScope } from "./variable-in-scope";

/**
 * Whether `identifier` refers, where it is written, to a parameter of `fn`:
 * a plain, defaulted, destructured or rest one, read from the body of `fn`
 * or from a function nested in it. `false` when a closer declaration shadows
 * the parameter, and for a parameter of another function.
 */
export function isParameterOf(
	sourceCode: SourceCode,
	identifier: ESTree.IdentifierReference,
	fn: FunctionNode
): boolean {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable === null) {
		return false;
	}

	return variable.defs.some((definition) => definition.type === "Parameter" && definition.node === fn);
}
