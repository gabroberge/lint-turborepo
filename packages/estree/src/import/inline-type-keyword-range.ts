import type { ESTree } from "@oxlint/plugins";

import { startOf } from "../range/start-of";

/**
 * The inline `type` keyword of an import or export specifier, with the space
 * after it. Removing the range leaves the name and any `as` alias.
 */
export function inlineTypeKeywordRange(specifier: ESTree.ExportSpecifier | ESTree.ImportSpecifier): [number, number] {
	const name = specifier.type === "ImportSpecifier" ? specifier.imported : specifier.local;

	return [startOf(specifier), startOf(name)];
}
