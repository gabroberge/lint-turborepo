import type { SortableField } from "./field-groups";

/** Compares fields by name, in English collation, so `api` comes before `Router`. */
export function byName(left: SortableField, right: SortableField): number {
	return left.name.localeCompare(right.name, "en");
}

/** The group sorted by field name, in English collation, so `api` comes before `Router`. */
export function sortedFields(group: readonly SortableField[]): SortableField[] {
	return group.toSorted(byName);
}
