import { indentOf } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer, SourceCode } from "@oxlint/plugins";

import { endOfLineComments } from "./end-of-line-comments";
import { removeFromBraces } from "./remove-from-braces";
import { typeImportText } from "./type-import-text";

export function splitOut(
	fixer: Fixer,
	sourceCode: SourceCode,
	node: ESTree.ImportDeclaration,
	inlineTypes: ESTree.ImportSpecifier[]
): Fix[] {
	const end = endOfLineComments(sourceCode, node);
	const addTypeImport = fixer.insertTextAfterRange(
		[end, end],
		`\n${indentOf(sourceCode.text, node)}${typeImportText(sourceCode, node, inlineTypes)}`
	);

	return [...removeFromBraces(fixer, sourceCode, node, inlineTypes), addTypeImport];
}
