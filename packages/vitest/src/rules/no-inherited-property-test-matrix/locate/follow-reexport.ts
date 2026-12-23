import type { TypeScript } from "@gabroberge/typescript-ast";
import type { SourceFile } from "typescript";

import { exportedClassFrom } from "./exported-class-from";
import { locateClass } from "./locate-class";
import type { Located } from "./located";

/**
 * Follow a named re-export to the class it names. A relative `export { X } from`
 * is resolved in the other file; a local `export { X }` is looked up here.
 */
export function followReexport(
	ts: TypeScript,
	source: SourceFile,
	exportName: string,
	visited: Set<string>
): Located | null {
	for (const statement of source.statements) {
		if (
			!ts.isExportDeclaration(statement) ||
			!statement.exportClause ||
			!ts.isNamedExports(statement.exportClause)
		) {
			continue;
		}

		for (const specifier of statement.exportClause.elements) {
			if (specifier.name.text !== exportName) {
				continue;
			}

			const localName = specifier.propertyName?.text ?? specifier.name.text;
			if (statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)) {
				return exportedClassFrom(ts, source, statement.moduleSpecifier.text, localName, visited);
			}

			return locateClass(ts, source, localName, visited);
		}
	}

	return null;
}
