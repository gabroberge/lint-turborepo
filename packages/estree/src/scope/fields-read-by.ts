import type { ESTree } from "@oxlint/plugins";

import { classMemberName } from "../name/class-member-name";
import { thisMemberNames } from "../name/this-member-names";

/**
 * The fields among `fields`, other than `reader`, that `reader`'s initializer
 * reads through `this`, as `thisMemberNames` finds them, in `fields` order.
 */
export function fieldsReadBy(
	reader: ESTree.PropertyDefinition,
	fields: readonly ESTree.PropertyDefinition[]
): ESTree.PropertyDefinition[] {
	if (reader.value === null) {
		return [];
	}

	const names = thisMemberNames(reader.value);

	return fields.filter((field) => {
		const name = classMemberName(field);

		return field !== reader && name !== null && names.has(name);
	});
}
