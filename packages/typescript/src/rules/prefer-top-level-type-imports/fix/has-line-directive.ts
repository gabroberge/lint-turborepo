import { startOf } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { endOfLineComments } from "./end-of-line-comments";

const LINE_DIRECTIVE = /^[\s*]*(?:(?:eslint|oxlint)-disable-(?:next-)?line|@ts-(?:expect-error|ignore))\b/u;

/**
 * Whether a suppression that applies to a line touches the import: above it,
 * inside it, or at the end of its line. Splitting the import moves code and
 * comments to other lines, so the suppression would cover something else.
 */
export function hasLineDirective(sourceCode: SourceCode, node: ESTree.ImportDeclaration): boolean {
	const lineEnd = endOfLineComments(sourceCode, node);
	const comments = [
		...sourceCode.getCommentsBefore(node),
		...sourceCode.getCommentsInside(node),
		...sourceCode.getCommentsAfter(node).filter((comment) => startOf(comment) < lineEnd)
	];

	return comments.some((comment) => LINE_DIRECTIVE.test(comment.value));
}
