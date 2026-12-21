import type { ESTree, SourceCode } from "@oxlint/plugins";

import { endOfLineComments } from "../comment/end-of-line-comments";
import { ownedStart } from "./owned-start";

/**
 * The text a node owns when it moves: from `ownedStart`, with the comments
 * above it, to `endOfLineComments`, with the comments that end its last line.
 */
export function ownedRange(sourceCode: SourceCode, node: ESTree.Node): [number, number] {
	return [ownedStart(sourceCode, node), endOfLineComments(sourceCode, node)];
}
