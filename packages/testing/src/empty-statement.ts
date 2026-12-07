import type { ESTree } from "@oxlint/plugins";

/** A bare `EmptyStatement` node, a lone `;`. */
export function emptyStatement(): ESTree.EmptyStatement {
	return { type: "EmptyStatement" } as unknown as ESTree.EmptyStatement;
}
