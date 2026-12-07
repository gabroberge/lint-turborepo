import type { ESTree, SourceCode } from "@oxlint/plugins";

import { startOf } from "../range/start-of";
import { endOfLineComments } from "./end-of-line-comments";

const LINE_DIRECTIVE = /^[\s*]*(?:(?:eslint|oxlint)-disable-(?:next-)?line|@ts-(?:expect-error|ignore))\b/u;

/**
 * Whether a suppression that applies to a line touches `node`: above it,
 * inside it, or at the end of its line. A fix that moves code or comments to
 * other lines would make the suppression cover something else. Covers
 * `eslint-` and `oxlint-disable-line` / `-next-line`, `@ts-expect-error` and
 * `@ts-ignore`.
 */
export function hasLineDirective(sourceCode: SourceCode, node: ESTree.Node): boolean {
	const lineEnd = endOfLineComments(sourceCode, node);
	const comments = [
		...sourceCode.getCommentsBefore(node),
		...sourceCode.getCommentsInside(node),
		...sourceCode.getCommentsAfter(node).filter((comment) => startOf(comment) < lineEnd)
	];

	return comments.some((comment) => LINE_DIRECTIVE.test(comment.value));
}
