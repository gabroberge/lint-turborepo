import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { variableReads } from "./variable-reads";

/**
 * The identifiers that read the parameter of `fn` at `index`, or `null` when
 * that parameter cannot stand for the argument it receives: it is missing,
 * destructured, a rest or a default one, it is assigned again, or the
 * function declares `this` as its first parameter.
 */
export function parameterReads(sourceCode: SourceCode, fn: FunctionNode, index: number): ESTree.Node[] | null {
	const parameter = fn.params[index];
	const [first] = fn.params;
	if (parameter?.type !== "Identifier" || (first?.type === "Identifier" && first.name === "this")) {
		return null;
	}

	const variable = sourceCode
		.getDeclaredVariables(fn)
		.find(
			(candidate) =>
				candidate.name === parameter.name &&
				candidate.defs.some((definition) => definition.type === "Parameter")
		);
	if (variable === undefined || variable.references.some((reference) => reference.isWrite())) {
		return null;
	}

	return variableReads(variable);
}
