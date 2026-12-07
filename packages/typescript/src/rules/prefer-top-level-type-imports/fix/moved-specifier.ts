import { endOf, inlineTypeKeywordRange } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { specifierComments } from "./specifier-comments";

/** An inline type specifier as it reads in the new `import type`. */
export interface MovedSpecifier {
	hasLineComment: boolean;
	leading: string[];
	/** The specifier without its `type` keyword, inner comments included. */
	text: string;
	trailing: string[];
}

export function movedSpecifier(sourceCode: SourceCode, specifier: ESTree.ImportSpecifier): MovedSpecifier {
	const { text } = sourceCode;
	const { leading, trailing } = specifierComments(sourceCode, specifier);
	const [, afterKeyword] = inlineTypeKeywordRange(text, specifier);
	const comments = [...leading, ...sourceCode.getCommentsInside(specifier), ...trailing];

	return {
		hasLineComment: comments.some((comment) => comment.type === "Line"),
		leading: leading.map((comment) => text.slice(...comment.range)),
		text: text.slice(afterKeyword, endOf(specifier)),
		trailing: trailing.map((comment) => text.slice(...comment.range))
	};
}
