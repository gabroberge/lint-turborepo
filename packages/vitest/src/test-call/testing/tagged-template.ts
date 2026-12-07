import type { ESTree } from "@oxlint/plugins";

/** `` tag`…` `` with an empty template. */
export function taggedTemplate(tag: ESTree.Expression): ESTree.TaggedTemplateExpression {
	return {
		quasi: { expressions: [], quasis: [], type: "TemplateLiteral" },
		tag,
		type: "TaggedTemplateExpression"
	} as unknown as ESTree.TaggedTemplateExpression;
}
