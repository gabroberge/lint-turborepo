import { classMemberName, endOf, startOf } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export interface SortableField {
	name: string;
	node: ESTree.PropertyDefinition;
}

const BLANK_LINE = /\n[\t ]*\r?\n/u;

/**
 * The runs of consecutive fields in a class body that `isSorted` selects and
 * that sort together. Any other member, a field without a static name, a
 * change of accessibility, `readonly` or `static`, or a blank line ends a
 * group. Groups of one are left out.
 */
export function fieldGroups(
	text: string,
	members: readonly ESTree.ClassElement[],
	isSorted: (field: ESTree.PropertyDefinition) => boolean
): SortableField[][] {
	const groups: SortableField[][] = [];
	let current: SortableField[] = [];

	for (const member of members) {
		const next = sortableField(member, isSorted);
		const previous = current.at(-1);
		if (next === null || (previous !== undefined && !continuesGroup(text, previous.node, next.node))) {
			groups.push(current);
			current = [];
		}

		if (next !== null) {
			current.push(next);
		}
	}

	groups.push(current);
	return groups.filter((group) => group.length > 1);
}

function continuesGroup(text: string, previous: ESTree.PropertyDefinition, next: ESTree.PropertyDefinition): boolean {
	const sameModifiers =
		previous.accessibility === next.accessibility &&
		previous.readonly === next.readonly &&
		previous.static === next.static;

	return sameModifiers && !BLANK_LINE.test(text.slice(endOf(previous), startOf(next)));
}

function sortableField(
	member: ESTree.ClassElement,
	isSorted: (field: ESTree.PropertyDefinition) => boolean
): SortableField | null {
	if (member.type !== "PropertyDefinition" || !isSorted(member)) {
		return null;
	}

	const name = classMemberName(member);
	if (name === null) {
		return null;
	}

	return { name, node: member };
}
