import { inlineTypeSpecifiers } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

import { hasLineDirective } from "./fix/has-line-directive";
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

	context.report({
		fix(fixer) {
			if (inlineTypes.length === node.specifiers.length) {
				return hoistType(fixer, context.sourceCode.text, node, inlineTypes);
			}

			if (hasLineDirective(context.sourceCode, node)) {
				return null;
			}

			return splitOut(fixer, context.sourceCode, node, inlineTypes);
		},
		messageId: "inlineType",
		node
	});
}
