import { listItemRemovalRange, namedSpecifiers } from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer, Ranged, SourceCode } from "@oxlint/plugins";

import { keepLineBreak } from "./keep-line-break";
import { removeBraces } from "./remove-braces";
import { specifierSpan } from "./specifier-span";

/**
 * Removes the inline type specifiers from the braces. Each one leaves with its
 * own comments, and the comments of the specifiers that stay are kept.
 */
export function removeFromBraces(
	fixer: Fixer,
	sourceCode: SourceCode,
	node: ESTree.ImportDeclaration,
	inlineTypes: ESTree.ImportSpecifier[]
): Fix[] {
	const named = namedSpecifiers(node);
	const removed = new Set(inlineTypes);

	if (named.every((specifier) => removed.has(specifier))) {
		return removeBraces(fixer, sourceCode, node);
	}

	const spans: Ranged[] = [];
	const removedSpans = new Set<Ranged>();
	for (const specifier of named) {
		const span = specifierSpan(sourceCode, specifier);
		spans.push(span);
		if (removed.has(specifier)) {
			removedSpans.add(span);
		}
	}

	const fixes: Fix[] = [];
	for (const [index, span] of spans.entries()) {
		if (removedSpans.has(span)) {
			fixes.push(fixer.removeRange(keepLineBreak(sourceCode, listItemRemovalRange(spans, removedSpans, index))));
		}
	}

	return fixes;
}
