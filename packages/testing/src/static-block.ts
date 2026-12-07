import type { ESTree } from "@oxlint/plugins";

/** A bare class `StaticBlock` node holding `body`. */
export function staticBlock(body: ESTree.Statement[] = []): ESTree.StaticBlock {
	return { body, type: "StaticBlock" } as unknown as ESTree.StaticBlock;
}
