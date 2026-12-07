import type { ESTree } from "@oxlint/plugins";

import type { Binding } from "../binding/binding";

export function isNamespaceDecorator(
	expression: ESTree.MemberExpression,
	bindings: ReadonlyMap<string, Binding>
): boolean {
	if (expression.computed || expression.object.type !== "Identifier" || expression.property.type !== "Identifier") {
		return false;
	}

	const namespace = bindings.get(expression.object.name);
	if (namespace?.type !== "namespace") {
		return false;
	}

	return namespace.exportedNames.has(expression.property.name);
}
