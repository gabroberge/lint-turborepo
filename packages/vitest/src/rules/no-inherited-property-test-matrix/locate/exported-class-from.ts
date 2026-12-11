import type { SourceFile } from "typescript";

import { readSource } from "../source/read-source";
import { resolveModule } from "../source/resolve-module";
import { exportedClass } from "./exported-class";
import type { Located } from "./located";

/**
 * The class exported as `exportName` by the module that `specifier` names
 * from `source`. A module that cannot be resolved or read is unknown.
 */
export function exportedClassFrom(
	source: SourceFile,
	specifier: string,
	exportName: string,
	visited: Set<string>
): Located | null {
	const resolved = resolveModule(source.fileName, specifier);
	if (resolved === null) {
		return null;
	}

	const other = readSource(resolved);
	if (other === null) {
		return null;
	}

	return exportedClass(other, exportName, visited);
}
