import type ts from "typescript";

import { statementDeclaration } from "./statement-declaration";

/** The first top-level declaration of `name` in the source file; throws when there is none. */
export function topLevelDeclaration(sourceFile: ts.SourceFile, name: string): ts.Node {
	for (const statement of sourceFile.statements) {
		const declaration = statementDeclaration(statement, name);
		if (declaration !== undefined) {
			return declaration;
		}
	}

	throw new Error(`No top-level declaration named ${name}`);
}
