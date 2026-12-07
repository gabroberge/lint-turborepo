import { listItemRemovalRange, namedSpecifiers } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer, SourceCode } from "@oxlint/plugins";

import { removeBraces } from "./remove-braces";

export function removeFromBraces(
	fixer: Fixer,
	sourceCode: SourceCode,
	node: ESTree.ImportDeclaration,
	inlineTypes: ESTree.ImportSpecifier[]
): Fix[] {
	const named = namedSpecifiers(node);
	const removed = new Set(inlineTypes);

	if (named.every((specifier) => removed.has(specifier))) {
		return [removeBraces(fixer, sourceCode, node)];
	}

	return named.flatMap((specifier, index) =>
		removed.has(specifier) ? [fixer.removeRange(listItemRemovalRange(named, removed, index))] : []
	);
}
