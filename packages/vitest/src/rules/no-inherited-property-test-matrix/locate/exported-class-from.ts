import type { TypeScript } from "@gabroberge/typescript-ast";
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
	ts: TypeScript,
	source: SourceFile,
	specifier: string,
	exportName: string,
	visited: Set<string>
): Located | null {
	const resolved = resolveModule(source.fileName, specifier);
	if (resolved === null) {
		return null;
	}

	const other = readSource(ts, resolved);
	if (other === null) {
		return null;
	}

	return exportedClass(ts, other, exportName, visited);
}
