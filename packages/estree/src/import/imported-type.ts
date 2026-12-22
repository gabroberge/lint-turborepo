import type { ESTree, SourceCode } from "@oxlint/plugins";

import { exportedName } from "../name/exported-name";
import type { ImportBinding } from "./import-binding";
import type { ImportedValue } from "./named-import-value";
import { referencedImport } from "./referenced-import";

/**
 * The module and exported name a type name reads through an import, type-only
 * or not: `X` bound to a named import, aliased or not, or `ns.X` where `ns`
 * is bound to a namespace import. `null` for a type the file declares, a
 * default import, a deeper qualified name, or a name a closer declaration
 * shadows.
 */
export function importedType(sourceCode: SourceCode, typeName: ESTree.TSTypeName): ImportedValue | null {
	if (typeName.type === "Identifier") {
		const binding = referencedImport(sourceCode, typeName);
		if (binding?.specifier.type !== "ImportSpecifier") {
			return null;
		}

		return exportOf(binding, exportedName(binding.specifier.imported));
	}

	if (typeName.type !== "TSQualifiedName" || typeName.left.type !== "Identifier") {
		return null;
	}

	const binding = referencedImport(sourceCode, typeName.left);
	if (binding?.specifier.type !== "ImportNamespaceSpecifier") {
		return null;
	}

	return exportOf(binding, typeName.right.name);
}

function exportOf(binding: ImportBinding, name: string | null): ImportedValue | null {
	if (name === null) {
		return null;
	}

	return { name, source: binding.declaration.source.value };
}
