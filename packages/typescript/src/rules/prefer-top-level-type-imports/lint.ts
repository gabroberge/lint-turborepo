import { inlineTypeSpecifiers } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

import { hoistType } from "./fix/hoist-type";
import { splitOut } from "./fix/split-out";

export function lint(context: Context, node: ESTree.ImportDeclaration): void {
	if (node.importKind === "type") {
		return;
	}

	const inlineTypes = inlineTypeSpecifiers(node);
	if (inlineTypes.length === 0) {
		return;
	}

	const everySpecifierIsInlineType = inlineTypes.length === node.specifiers.length;

	context.report({
		fix(fixer) {
			return everySpecifierIsInlineType
				? hoistType(fixer, node, inlineTypes)
				: splitOut(fixer, context.sourceCode, node, inlineTypes);
		},
		messageId: "inlineType",
		node
	});
}
