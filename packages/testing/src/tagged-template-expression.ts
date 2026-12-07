import type { ESTree } from "@oxlint/plugins";

/** A bare `TaggedTemplateExpression` node, `` tag`` `` with an empty template. */
export function taggedTemplateExpression(tag: ESTree.Expression): ESTree.TaggedTemplateExpression {
	return {
		quasi: { expressions: [], quasis: [], type: "TemplateLiteral" },
		tag,
		type: "TaggedTemplateExpression"
	} as unknown as ESTree.TaggedTemplateExpression;
}
