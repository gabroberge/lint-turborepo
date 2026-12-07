import type { ESTree } from "@oxlint/plugins";

/** A bare `BlockStatement` node holding `body`. */
export function blockStatement(body: ESTree.Statement[] = []): ESTree.BlockStatement {
	return { body, type: "BlockStatement" } as unknown as ESTree.BlockStatement;
}
