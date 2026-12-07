import type { ESTree, SourceCode } from "@oxlint/plugins";

import { lineStartOf } from "./line-start-of";
import { startOf } from "./start-of";

/**
 * Where a node starts once it owns the comments directly above it: the start
 * of the line of its first leading comment, or of its own line.
 */
export function ownedLineStart(sourceCode: SourceCode, node: ESTree.Node): number {
	const [firstComment] = sourceCode.getCommentsBefore(node);

	return lineStartOf(sourceCode.text, startOf(firstComment ?? node));
}
