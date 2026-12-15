import type { ESTree } from "@oxlint/plugins";

/** A bare dynamic `ImportExpression` node, `import(source)`, without options. */
export function importExpression(source: ESTree.Expression): ESTree.ImportExpression {
	return { options: null, phase: null, source, type: "ImportExpression" } as unknown as ESTree.ImportExpression;
}
