import { staticValueKey } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** Every comparable entry that repeats an earlier one. The first occurrence is not included. */
export function duplicateEntries(
	rows: readonly ESTree.ArrayExpressionElement[],
	undefinedIsGlobal: boolean
): ESTree.Node[] {
	const seen = new Set<string>();
	const duplicates: ESTree.Node[] = [];

	for (const row of rows) {
		if (row === null || row.type === "SpreadElement") {
			continue;
		}

		const key = staticValueKey(row, undefinedIsGlobal);
		if (key === null) {
			continue;
		}

		if (seen.has(key)) {
			duplicates.push(row);
			continue;
		}

		seen.add(key);
	}

	return duplicates;
}
