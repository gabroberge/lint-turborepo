import type { ESTree, SourceCode } from "@oxlint/plugins";

import { endOf } from "./end-of";
import { startOf } from "./start-of";

/**
 * Where a node starts once it owns the comments above it: its first leading
 * comment that sits below the token before it, or the node itself. A comment
 * on the line of the previous token, as in `a; // note`, belongs to that
 * line. Unlike `ownedLineStart`, the offset is not moved to a line start.
 */
export function ownedStart(sourceCode: SourceCode, node: ESTree.Node): number {
	const comments = sourceCode.getCommentsBefore(node);
	const tokenBefore = sourceCode.getTokenBefore(node);
	if (tokenBefore === null) {
		return startOf(comments[0] ?? node);
	}

	const previousEnd = endOf(tokenBefore);
	const owned = comments.find((comment) => sourceCode.text.slice(previousEnd, startOf(comment)).includes("\n"));

	return startOf(owned ?? node);
}
