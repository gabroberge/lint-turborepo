import type { StaticStringElement } from "@gabroberge/oxlint-estree";

import { comparePaths } from "../../../order-routes";

export function sortPathElements(elements: readonly StaticStringElement[]): StaticStringElement[] {
	return elements.toSorted((left, right) => comparePaths(left.value, right.value));
}
