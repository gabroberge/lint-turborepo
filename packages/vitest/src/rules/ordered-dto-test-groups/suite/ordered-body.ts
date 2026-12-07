import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { ClassifiedChild, UnclassifiedChild } from "../child/classify-child";
import { rewriteSuiteBody } from "../rewrite/rewrite-suite-body";

/**
 * The suite body rewritten in order, or null when a child is unclassified:
 * its place in the order is unknown, so the body is not rewritten.
 */
export function orderedBody(
	sourceCode: SourceCode,
	block: ESTree.BlockStatement,
	sorted: readonly ClassifiedChild[],
	unclassified: readonly UnclassifiedChild[]
): string | null {
	if (unclassified.length > 0) {
		return null;
	}

	return rewriteSuiteBody(
		sourceCode.text,
		sourceCode,
		block,
		sorted.map((child) => child.statement)
	);
}
