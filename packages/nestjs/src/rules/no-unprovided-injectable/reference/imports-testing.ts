import type { TypeScript } from "@gabroberge/typescript-ast";
import type { SourceFile } from "typescript";

const NEST_TESTING = "@nestjs/testing";

/**
 * Whether a file imports `@nestjs/testing`: it is test code, and what it
 * does with a class says nothing of the application.
 */
export function importsTesting(ts: TypeScript, sourceFile: SourceFile): boolean {
	return sourceFile.statements.some(
		(statement) =>
			ts.isImportDeclaration(statement) &&
			ts.isStringLiteral(statement.moduleSpecifier) &&
			statement.moduleSpecifier.text === NEST_TESTING
	);
}
