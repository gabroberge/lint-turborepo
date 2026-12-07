import type { ESTree, SourceCode } from "@oxlint/plugins";

import { endOf } from "../range/end-of";
import { startOf } from "../range/start-of";

/**
 * Where the line of `node` ends: after `node`, or after the comments that
 * follow it on its last line, which describe it.
 */
export function endOfLineComments(sourceCode: SourceCode, node: ESTree.Node): number {
	let end = endOf(node);

	for (const comment of sourceCode.getCommentsAfter(node)) {
		if (sourceCode.text.slice(end, startOf(comment)).includes("\n")) {
			return end;
		}

		end = endOf(comment);
	}

	return end;
}
