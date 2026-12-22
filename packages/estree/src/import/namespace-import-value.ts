import type { ImportBinding } from "./import-binding";
import type { ImportedValue } from "./named-import-value";

/** The module and name of the member `name` read on a namespace value import, or `null` for any other binding. */
export function namespaceImportValue(binding: ImportBinding | null, name: string | null): ImportedValue | null {
	if (binding === null || name === null || binding.declaration.importKind === "type") {
		return null;
	}

	if (binding.specifier.type !== "ImportNamespaceSpecifier") {
		return null;
	}

	return { name, source: binding.declaration.source.value };
}
