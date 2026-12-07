import { identifierName, unwrapExpression, variableInScope } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { BindingKey } from "./binding-key";

/** The binding an identifier refers to at its own position. Anything else has none. */
export function resolveBinding(sourceCode: SourceCode, node: ESTree.Node): BindingKey | null {
	const identifier = unwrapExpression(node);
	const name = identifierName(identifier);
	if (name === null) {
		return null;
	}

	const variable = variableInScope(sourceCode.getScope(identifier), name);
	if (variable === null) {
		return name;
	}

	return variable;
}
