import { nonComputedMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Binding } from "../binding/binding-from-exported-name";
import { bindingFromExportedName } from "../binding/binding-from-exported-name";

export function namespaceExportBinding(
	expression: ESTree.MemberExpression,
	bindings: ReadonlyMap<string, Binding>
): Binding | null {
	const exportName = nonComputedMemberName(expression);
	if (exportName === null || expression.object.type !== "Identifier") {
		return null;
	}

	const namespace = bindings.get(expression.object.name);
	if (namespace?.type !== "namespace") {
		return null;
	}

	return bindingFromExportedName(exportName);
}
