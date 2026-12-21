import type { ESTree } from "@oxlint/plugins";

/** Template text written in the decorator: the `template`, or the expression of a host binding. */
export interface InlineTemplate {
	kind: "inline";
	node: ESTree.Expression;
	/**
	 * The source offset of the text's first character, or `null` when an
	 * escape sequence makes text offsets differ from source offsets.
	 */
	start: number | null;
	text: string;
}

/** The `text` of the string literal `node`, located in `sourceText`. */
export function inlineTemplate(node: ESTree.Expression, text: string, sourceText: string): InlineTemplate {
	// The literal's text between its quotes or backticks.
	const start = node.range[0] + 1;
	if (sourceText.slice(start, node.range[1] - 1) !== text) {
		return { kind: "inline", node, start: null, text };
	}

	return { kind: "inline", node, start, text };
}
