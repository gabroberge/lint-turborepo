import type { ESTree } from "@oxlint/plugins";

import type { Binding } from "./binding";
import { collectSpecifier } from "./collect-specifier";
import { MANAGED_CLASS_DECORATORS } from "./managed-class-decorators";

export function collectImport(node: ESTree.ImportDeclaration, bindings: Map<string, Binding>): void {
	if (node.importKind === "type") {
		return;
	}

	const exportedNames = MANAGED_CLASS_DECORATORS.get(node.source.value);
	if (exportedNames === undefined) {
		return;
	}

	for (const specifier of node.specifiers) {
		collectSpecifier(specifier, exportedNames, bindings);
	}
}
