import type { TypeScript } from "@gabroberge/typescript-ast";
import type { SourceFile } from "typescript";

export interface ImportedBinding {
	imported: string;
	specifier: string;
}

export function importedBinding(ts: TypeScript, source: SourceFile, name: string): ImportedBinding | null {
	for (const statement of source.statements) {
		if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) {
			continue;
		}

		const clause = statement.importClause;
		if (!clause) {
			continue;
		}

		if (clause.name?.text === name) {
			return { imported: "default", specifier: statement.moduleSpecifier.text };
		}

		const named = clause.namedBindings;
		if (!named || !ts.isNamedImports(named)) {
			continue;
		}

		for (const specifier of named.elements) {
			if (specifier.name.text !== name) {
				continue;
			}

			return {
				imported: specifier.propertyName?.text ?? specifier.name.text,
				specifier: statement.moduleSpecifier.text
			};
		}
	}

	return null;
}
