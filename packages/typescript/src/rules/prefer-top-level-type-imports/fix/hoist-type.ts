import { inlineTypeKeywordRange, startOf } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer } from "@oxlint/plugins";

const IMPORT_KEYWORD = "import";

export function hoistType(
	fixer: Fixer,
	text: string,
	node: ESTree.ImportDeclaration,
	inlineTypes: ESTree.ImportSpecifier[]
): Fix[] {
	const importKeyword = startOf(node);

	return [
		fixer.insertTextAfterRange([importKeyword, importKeyword + IMPORT_KEYWORD.length], " type"),
		...inlineTypes.map((specifier) => fixer.removeRange(inlineTypeKeywordRange(text, specifier)))
	];
}
