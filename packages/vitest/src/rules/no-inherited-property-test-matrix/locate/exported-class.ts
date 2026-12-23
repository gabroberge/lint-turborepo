import type { TypeScript } from "@gabroberge/typescript-ast";
import { isExported } from "@gabroberge/typescript-ast";
import type { SourceFile } from "typescript";

import { boundClass } from "./bound-class";
import { exportedDefault } from "./exported-default";
import { followReexport } from "./follow-reexport";
import type { Located } from "./located";
import { markVisit } from "./mark-visit";

/**
 * The class bound to an export name in this file, including a default export
 * and a named re-export. Package and unresolved exports are not assumed.
 */
export function exportedClass(
	ts: TypeScript,
	source: SourceFile,
	exportName: string,
	visited: Set<string>
): Located | null {
	if (!markVisit(visited, "export", source.fileName, exportName)) {
		return null;
	}

	if (exportName === "default") {
		return exportedDefault(ts, source, visited);
	}

	for (const statement of source.statements) {
		if (!isExported(ts, statement)) {
			continue;
		}

		const bound = boundClass(ts, statement, exportName, source);
		if (bound === "unresolved") {
			return null;
		}

		if (bound !== null) {
			return bound;
		}
	}

	return followReexport(ts, source, exportName, visited);
}
