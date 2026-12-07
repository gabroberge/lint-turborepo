import type { ESTree } from "@oxlint/plugins";

export function arrow(): ESTree.ArrowFunctionExpression {
	return {
		async: false,
		body: { body: [], type: "BlockStatement" },
		expression: false,
		params: [],
		type: "ArrowFunctionExpression"
	} as unknown as ESTree.ArrowFunctionExpression;
}
