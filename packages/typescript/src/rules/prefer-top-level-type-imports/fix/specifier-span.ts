import { endOf, startOf } from "@gabroberge/oxlint-estree";
import type { ESTree, Ranged, SourceCode } from "@oxlint/plugins";

import { specifierComments } from "./specifier-comments";

/** A specifier together with the comments that belong to it. */
export function specifierSpan(sourceCode: SourceCode, specifier: ESTree.ImportSpecifier): Ranged {
	const { leading, trailing } = specifierComments(sourceCode, specifier);
	const first = leading.at(0) ?? specifier;
	const last = trailing.at(-1) ?? specifier;

	return { range: [startOf(first), endOf(last)] };
}
