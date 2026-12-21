import type { ESTree } from "@oxlint/plugins";

import { fieldsReadBy } from "./fields-read-by";

/**
 * Whether writing the class `fields` in `order`, a permutation of them, keeps
 * every field whose initializer reads another one of them through `this` on
 * the same side of it. Fields initialize in declaration order, so a read that
 * changes sides would see a different value.
 */
export function keepsFieldReadOrder(
	fields: readonly ESTree.PropertyDefinition[],
	order: readonly ESTree.PropertyDefinition[]
): boolean {
	return fields.every((reader) =>
		fieldsReadBy(reader, fields).every((read) => {
			const readsEarlier = fields.indexOf(read) < fields.indexOf(reader);
			const readsEarlierInOrder = order.indexOf(read) < order.indexOf(reader);

			return readsEarlier === readsEarlierInOrder;
		})
	);
}
