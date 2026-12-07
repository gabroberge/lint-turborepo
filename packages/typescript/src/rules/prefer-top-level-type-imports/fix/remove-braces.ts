import { defaultSpecifier, endOf } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer, SourceCode } from "@oxlint/plugins";

/** `import D, { type A } from "x"` keeps only the default: drop `, { … }`. */
export function removeBraces(fixer: Fixer, sourceCode: SourceCode, node: ESTree.ImportDeclaration): Fix {
	const defaultImport = defaultSpecifier(node);
	const fromKeyword = sourceCode.getTokenBefore(node.source);
	const closingBrace = fromKeyword === null ? null : sourceCode.getTokenBefore(fromKeyword);
	if (defaultImport === null || closingBrace === null) {
		throw new Error("removeBraces: expected a default import followed by named specifiers");
	}

	return fixer.removeRange([endOf(defaultImport), endOf(closingBrace)]);
}
