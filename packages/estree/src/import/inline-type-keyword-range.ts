import type { ESTree } from "@oxlint/plugins";

import { startOf } from "../range/start-of";

const TYPE_KEYWORD = "type";

/**
 * The inline `type` keyword of an import or export specifier, with the
 * whitespace after it. Removing the range leaves the rest of the specifier,
 * comments included.
 */
export function inlineTypeKeywordRange(
	text: string,
	specifier: ESTree.ExportSpecifier | ESTree.ImportSpecifier
): [number, number] {
	const start = startOf(specifier);
	const whitespace = /\s*/uy;
	whitespace.lastIndex = start + TYPE_KEYWORD.length;
	whitespace.exec(text);

	return [start, whitespace.lastIndex];
}
