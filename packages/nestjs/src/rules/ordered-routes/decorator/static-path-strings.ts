import { staticStringElements } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** The static paths of an array argument. An empty array declares no path. */
export function staticPathStrings(array: ESTree.ArrayExpression): string[] | null {
	const elements = staticStringElements(array);
	if (elements === null || elements.length === 0) {
		return null;
	}

	return elements.map((element) => element.value);
}
