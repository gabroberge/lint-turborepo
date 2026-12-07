import type { ESTree } from "@oxlint/plugins";

/** A bare `TemplateLiteral` node with one quasi of `cooked` / `raw` text and the given `expressions`. */
export function templateLiteral(
	cooked: string | null,
	raw: string,
	expressions: ESTree.Expression[] = []
): ESTree.TemplateLiteral {
	return {
		expressions,
		quasis: [
			{
				tail: true,
				type: "TemplateElement",
				value: { cooked, raw }
			}
		],
		type: "TemplateLiteral"
	} as unknown as ESTree.TemplateLiteral;
}
