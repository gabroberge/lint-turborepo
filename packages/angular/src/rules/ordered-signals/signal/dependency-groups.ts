import { fieldsReadBy } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { SortableField } from "../../../ordered-fields";
import { byName, sortedFields } from "../../../ordered-fields";

/**
 * The group laid out in the fewest groups sorted by name that keep every two
 * fields where one reads the other through `this` in their written order.
 *
 * A field goes to the latest group of the earlier fields it is linked to, or
 * to the next one when its name sorts before theirs. Links point forward in
 * written order, so one pass in that order carries constraints through
 * transitive reads, and each group count matches the longest chain of
 * conflicting names, which no layout can go below.
 */
export function dependencyGroups(group: readonly SortableField[]): SortableField[][] {
	const nodes = group.map((field) => field.node);
	const reads = new Map(group.map((field) => [field.node, new Set(fieldsReadBy(field.node, nodes))]));
	const levels = new Map<SortableField, number>();

	for (const [index, field] of group.entries()) {
		const linked = group
			.slice(0, index)
			.filter((earlier) => readsOf(reads, field).has(earlier.node) || readsOf(reads, earlier).has(field.node));
		const level = Math.max(0, ...linked.map((earlier) => (levels.get(earlier) ?? 0) + conflicts(earlier, field)));

		levels.set(field, level);
	}

	const count = Math.max(...levels.values()) + 1;

	return Array.from({ length: count }, (_unused, level) =>
		sortedFields(group.filter((field) => levels.get(field) === level))
	);
}

/** 1 when sorting by name would put `later` before `earlier`, 0 otherwise. */
function conflicts(earlier: SortableField, later: SortableField): number {
	return Number(byName(later, earlier) < 0);
}

function readsOf(
	reads: ReadonlyMap<ESTree.PropertyDefinition, ReadonlySet<ESTree.PropertyDefinition>>,
	field: SortableField
): ReadonlySet<ESTree.PropertyDefinition> {
	return reads.get(field.node) ?? new Set();
}
