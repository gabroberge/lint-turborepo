import type { Comment, ESTree, SourceCode } from "@oxlint/plugins";

import { trailsPreviousSpecifier } from "./trails-previous-specifier";

export interface SpecifierComments {
	leading: Comment[];
	trailing: Comment[];
}

/**
 * The comments that belong to a specifier in its braces. A comment belongs to
 * the specifier it comes before, unless it ends the line of the comma after
 * the previous specifier: `B, // about B`. Every comment in the braces then
 * belongs to exactly one specifier.
 */
export function specifierComments(sourceCode: SourceCode, specifier: ESTree.ImportSpecifier): SpecifierComments {
	const leading = sourceCode
		.getCommentsBefore(specifier)
		.filter((comment) => !trailsPreviousSpecifier(sourceCode, comment));
	const trailing = sourceCode.getCommentsAfter(specifier);

	const separator = sourceCode.getTokenAfter(specifier);
	if (separator?.value !== ",") {
		return { leading, trailing };
	}

	const afterComma = sourceCode
		.getCommentsAfter(separator)
		.filter((comment) => trailsPreviousSpecifier(sourceCode, comment));

	return { leading, trailing: [...trailing, ...afterComma] };
}
