import type { ESTree, SourceCode } from "@oxlint/plugins";

import { endOf } from "../range/end-of";
import { startOf } from "../range/start-of";

/**
 * The `type` keyword of an `import type …` declaration, with the whitespace
 * after it. Removing the range leaves a value import, comments included.
 * Throws for a declaration that is not `import type`.
 */
export function importTypeKeywordRange(
	sourceCode: SourceCode,
	declaration: ESTree.ImportDeclaration
): [number, number] {
	const [, typeKeyword] = sourceCode.getFirstTokens(declaration, { count: 2 });
	if (declaration.importKind !== "type" || typeKeyword === undefined) {
		throw new Error("importTypeKeywordRange: expected an `import type` declaration");
	}

	const whitespace = /\s*/uy;
	whitespace.lastIndex = endOf(typeKeyword);
	whitespace.exec(sourceCode.text);

	return [startOf(typeKeyword), whitespace.lastIndex];
}
