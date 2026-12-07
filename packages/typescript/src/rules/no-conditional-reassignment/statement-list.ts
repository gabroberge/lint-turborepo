import type { ESTree } from "@oxlint/plugins";

/**
 * The statements held directly by `node`. A node that holds a single
 * statement, such as an `if` branch without braces or an export, has none.
 */
export function statementList(node: ESTree.Node): readonly ESTree.Node[] {
	if (
		node.type === "Program" ||
		node.type === "BlockStatement" ||
		node.type === "StaticBlock" ||
		node.type === "TSModuleBlock"
	) {
		return node.body;
	}

	if (node.type === "SwitchCase") {
		return node.consequent;
	}

	return [];
}
