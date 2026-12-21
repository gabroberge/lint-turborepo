import type { Context, VisitorWithHooks } from "@oxlint/plugins";

import { runRewrites } from "./fix/run-rewrites";
import { metadataArrays } from "./metadata/metadata-arrays";
import { sortOrderSensitiveOption } from "./options/sort-order-sensitive-option";
import { sortableRuns } from "./order/sortable-runs";

export function lint(context: Context): VisitorWithHooks {
	const sortOrderSensitive = sortOrderSensitiveOption(context);

	return {
		Decorator(node) {
			for (const metadata of metadataArrays(node, sortOrderSensitive)) {
				const rewrites = runRewrites(context.sourceCode, sortableRuns(metadata.array));
				if (rewrites.length === 0) {
					continue;
				}

				// Comments belong to the element next to them, and swapping slots would leave them behind.
				const fixable = context.sourceCode.getCommentsInside(metadata.array).length === 0;

				context.report({
					data: { decorator: metadata.decorator, key: metadata.keyName },
					fix(fixer) {
						if (!fixable) {
							return null;
						}

						return rewrites.map((rewrite) => fixer.replaceTextRange(rewrite.range, rewrite.text));
					},
					messageId: "unsorted",
					node: metadata.key
				});
			}
		}
	};
}
