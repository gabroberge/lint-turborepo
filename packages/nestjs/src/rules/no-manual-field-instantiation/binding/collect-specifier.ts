import { exportedName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Binding } from "./binding";

export function collectSpecifier(
	specifier: ESTree.ImportDeclarationSpecifier,
	exportedNames: ReadonlySet<string>,
	bindings: Map<string, Binding>
): void {
	if (specifier.type === "ImportSpecifier") {
		if (specifier.importKind === "type") {
			return;
		}

		const name = exportedName(specifier.imported);
		if (name === null || !exportedNames.has(name)) {
			return;
		}

		bindings.set(specifier.local.name, { type: "decorator" });
		return;
	}

	if (specifier.type === "ImportNamespaceSpecifier") {
		bindings.set(specifier.local.name, { exportedNames, type: "namespace" });
	}
}
