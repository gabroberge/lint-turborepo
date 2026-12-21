import type { SortableField } from "./field-groups";

/** The group sorted by field name, in English collation, so `api` comes before `Router`. */
export function sortedFields(group: readonly SortableField[]): SortableField[] {
	return group.toSorted((left, right) => left.name.localeCompare(right.name, "en"));
}
