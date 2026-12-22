import type { TypeScript } from "@gabroberge/typescript-ast";
import { innermostAt } from "@gabroberge/typescript-ast";
import type { MethodDeclaration, SourceFile } from "typescript";

/**
 * The method of `sourceFile` whose name covers `position`, an offset in the
 * text: the node of the program for a method the linter visits, given where
 * its key starts. `null` when no method is named there.
 */
export function methodDeclarationAt(
	ts: TypeScript,
	sourceFile: SourceFile,
	position: number
): MethodDeclaration | null {
	return innermostAt(sourceFile, position, (candidate) => {
		if (!ts.isMethodDeclaration(candidate)) {
			return null;
		}

		const { name } = candidate;
		if (position < name.getStart(sourceFile) || name.end <= position) {
			return null;
		}

		return candidate;
	});
}
