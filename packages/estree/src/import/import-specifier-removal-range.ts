import type { ESTree, SourceCode } from "@oxlint/plugins";

import { listItemRemovalRange } from "../list/list-item-removal-range";
import { endOf } from "../range/end-of";
import { startOf } from "../range/start-of";
import { defaultSpecifier } from "./default-specifier";
import { namedSpecifiers } from "./named-specifiers";

/**
 * The text to delete so a named specifier leaves its import declaration:
 * - the specifier and one comma, when other named specifiers stay;
 * - the braces and the comma before them, when only a default import stays;
 * - the declaration, with the line break that ends it when nothing else
 *   follows on its line, when it imports nothing else.
 */
export function importSpecifierRemovalRange(
	sourceCode: SourceCode,
	declaration: ESTree.ImportDeclaration,
	specifier: ESTree.ImportSpecifier
): [number, number] {
	const named = namedSpecifiers(declaration);
	if (named.length > 1) {
		return listItemRemovalRange(named, new Set([specifier]), named.indexOf(specifier));
	}

	const defaultImport = defaultSpecifier(declaration);
	if (defaultImport === null) {
		return declarationRange(sourceCode.text, declaration);
	}

	const closingBrace = sourceCode.getTokensBetween(specifier, declaration.source).at(-2);
	if (closingBrace === undefined) {
		throw new Error("importSpecifierRemovalRange: expected `}` and `from` after the specifier");
	}

	return [endOf(defaultImport), endOf(closingBrace)];
}

function declarationRange(text: string, declaration: ESTree.ImportDeclaration): [number, number] {
	const blankRestOfLine = /[\t ]*(?:\r?\n|$)/uy;
	blankRestOfLine.lastIndex = endOf(declaration);
	if (!blankRestOfLine.test(text)) {
		return [startOf(declaration), endOf(declaration)];
	}

	return [startOf(declaration), blankRestOfLine.lastIndex];
}
