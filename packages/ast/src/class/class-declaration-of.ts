import type { ClassDeclaration, SourceFile } from "typescript";

import type { TypeScript } from "../typescript";

/** The first class declaration among the statements of the source file, or `null`. */
export function classDeclarationOf(ts: TypeScript, source: SourceFile): ClassDeclaration | null {
	return source.statements.find((statement) => ts.isClassDeclaration(statement)) ?? null;
}
