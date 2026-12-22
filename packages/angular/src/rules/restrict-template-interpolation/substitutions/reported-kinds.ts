import type { PoorStringKind } from "@gabroberge/typescript-ast";

import type { SubstitutionPlace } from "./substitution";

/**
 * The kinds of poorly stringified values that a place reports. Angular
 * renders nothing for `null` and `undefined` in an interpolation, while a
 * template literal converts them to the text `null` and `undefined`.
 */
export function reportedKinds(
	kinds: ReadonlySet<PoorStringKind>,
	place: SubstitutionPlace
): ReadonlySet<PoorStringKind> {
	if (place === "interpolation") {
		return new Set([...kinds].filter((kind) => kind !== "nullish"));
	}

	return kinds;
}
