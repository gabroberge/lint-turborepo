import { keepsFieldReadOrder, reorderRewrite } from "@gabroberge/oxlint-estree";
import type { Context, ESTree, VisitorWithHooks } from "@oxlint/plugins";

import { fieldGroups } from "./field-groups";
import { sortedFields } from "./sorted-fields";

/**
 * Reports each group of fields selected by `isSorted` that is not sorted by
 * name, once, with the `unsorted` message on its first misplaced field. The
 * fix rewrites the whole group when `isReorderSafe` accepts the sorted order.
 * By default, that is unless a field reads another one of the group through
 * `this` and sorting would move one past the other.
 */
export function orderedFieldsVisitor(
	context: Context,
	isSorted: (field: ESTree.PropertyDefinition) => boolean,
	isReorderSafe: (
		fields: readonly ESTree.PropertyDefinition[],
		order: readonly ESTree.PropertyDefinition[]
	) => boolean = keepsFieldReadOrder
): VisitorWithHooks {
	return {
		ClassBody(node) {
			for (const group of fieldGroups(context.sourceCode.text, node.body, isSorted)) {
				const sorted = sortedFields(group);
				const misplaced = group.find((field, index) => field !== sorted[index]);
				if (misplaced === undefined) {
					continue;
				}

				const fields = group.map((field) => field.node);
				const order = sorted.map((field) => field.node);

				context.report({
					fix(fixer) {
						if (!isReorderSafe(fields, order)) {
							return null;
						}

						const rewrite = reorderRewrite(context.sourceCode, fields, [order]);
						return fixer.replaceTextRange(rewrite.range, rewrite.text);
					},
					messageId: "unsorted",
					node: misplaced.node.key
				});
			}
		}
	};
}
