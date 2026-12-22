import { exportedName } from "../name/exported-name";
import type { ImportBinding } from "./import-binding";

export interface ImportedValue {
	/** The name the module exports the value under, whatever its local alias. */
	name: string;
	/** The module specifier, as written in the import. */
	source: string;
}

/** The module and exported name of a named value import, or `null` for any other binding. */
export function namedImportValue(binding: ImportBinding | null): ImportedValue | null {
	if (binding === null || binding.declaration.importKind === "type") {
		return null;
	}

	if (binding.specifier.type !== "ImportSpecifier" || binding.specifier.importKind === "type") {
		return null;
	}

	const name = exportedName(binding.specifier.imported);
	if (name === null) {
		return null;
	}

	return { name, source: binding.declaration.source.value };
}
