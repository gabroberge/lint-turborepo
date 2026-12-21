import { keepsFieldReadOrder, reorderRewrite } from "@gabroberge/oxlint-estree";
import type { Context, ESTree, VisitorWithHooks } from "@oxlint/plugins";

import type { SortableField } from "./field-groups";
import { fieldGroups } from "./field-groups";
import { sortedFields } from "./sorted-fields";

/**
 * Reports each group of fields selected by `isSorted` that is not sorted by
 * name, once, with the `unsorted` message on its first misplaced field. The
 * fix writes the group as `arrange` lays it out, by default sorted in one
 * group, with a blank line between the groups of a layout that has several.
 * It applies when `isReorderSafe` accepts the resulting order. By default,
 * that is unless a field reads another one of the group through `this` and
 * the order would move one past the other.
 */
export function orderedFieldsVisitor(
	context: Context,
	isSorted: (field: ESTree.PropertyDefinition) => boolean,
	isReorderSafe: (
		fields: readonly ESTree.PropertyDefinition[],
		order: readonly ESTree.PropertyDefinition[]
	) => boolean = keepsFieldReadOrder,
	arrange: (group: readonly SortableField[]) => SortableField[][] = (group) => [sortedFields(group)]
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

				context.report({
					fix(fixer) {
						const layout = arrange(group).map((fieldsOfGroup) => fieldsOfGroup.map((field) => field.node));
						if (!isReorderSafe(fields, layout.flat())) {
							return null;
						}

						const rewrite = reorderRewrite(context.sourceCode, fields, layout);
						return fixer.replaceTextRange(rewrite.range, rewrite.text);
					},
					messageId: "unsorted",
					node: misplaced.node.key
				});
			}
		}
	};
}
