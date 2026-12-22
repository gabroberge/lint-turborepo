import type { Context, ESTree } from "@oxlint/plugins";

import type { RouteRewrite } from "../reorder/reorder-region";

export function reportUnorderedRoutes(context: Context, controller: ESTree.Class, rewrite: RouteRewrite): void {
	if (rewrite.edits.length === 0 && !rewrite.blockedByUnfixedArray) {
		return;
	}

	const diagnostic = {
		data: { className: controller.id?.name ?? "controller" },
		messageId: "unordered",
		node: rewrite.reportNode ?? controller
	} as const;

	if (rewrite.edits.length === 0) {
		context.report(diagnostic);
		return;
	}

	context.report({
		...diagnostic,
		fix: (fixer) => rewrite.edits.map((edit) => fixer.replaceTextRange(edit.range, edit.text))
	});
}
