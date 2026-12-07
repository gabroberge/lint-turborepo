import { defaultSpecifier, endOf, startOf } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer, SourceCode } from "@oxlint/plugins";

/**
 * `import D, { type A } from "x"` keeps only the default: drop `, { … }`.
 * Comments inside the braces move with the specifiers. The comma and the
 * braces go separately, so a comment around the comma stays.
 */
export function removeBraces(fixer: Fixer, sourceCode: SourceCode, node: ESTree.ImportDeclaration): Fix[] {
	const defaultImport = defaultSpecifier(node);
	if (defaultImport === null) {
		throw new Error("removeBraces: expected a default import followed by named specifiers");
	}

	const comma = sourceCode.getTokenAfter(defaultImport);
	const fromKeyword = sourceCode.getTokenBefore(node.source);
	if (comma === null || fromKeyword === null) {
		throw new Error("removeBraces: expected a default import followed by named specifiers");
	}

	const openingBrace = sourceCode.getTokenAfter(comma);
	const closingBrace = sourceCode.getTokenBefore(fromKeyword);
	if (openingBrace === null || closingBrace === null) {
		throw new Error("removeBraces: expected a default import followed by named specifiers");
	}

	const beforeBrace = sourceCode.getTokenBefore(openingBrace, { includeComments: true });
	if (beforeBrace === null) {
		throw new Error("removeBraces: expected a default import followed by named specifiers");
	}

	return [
		fixer.removeRange([startOf(comma), endOf(comma)]),
		fixer.removeRange([endOf(beforeBrace), endOf(closingBrace)])
	];
}
