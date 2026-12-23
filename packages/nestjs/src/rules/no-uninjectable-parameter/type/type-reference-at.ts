import type { TypeScript } from "@gabroberge/typescript-ast";
import { innermostAt } from "@gabroberge/typescript-ast";
import type { SourceFile, TypeReferenceNode } from "typescript";

/**
 * The type reference of `sourceFile` that starts at `start`, the offset of
 * its name in the text: the node of the program for a type reference the
 * linter visits. `null` when no type reference starts there.
 */
export function typeReferenceAt(ts: TypeScript, sourceFile: SourceFile, start: number): TypeReferenceNode | null {
	return innermostAt(sourceFile, start, (candidate) => {
		if (ts.isTypeReferenceNode(candidate) && candidate.getStart(sourceFile) === start) {
			return candidate;
		}

		return null;
	});
}
