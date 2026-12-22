import { staticString } from "@gabroberge/oxlint-estree";

import type { RoutePath } from "../../../controller-routes";

/**
 * The paths of a decorator when each is written in the decorator itself, as a
 * string or by the absence of an argument. `null` when one is unresolved or
 * read through a constant: the handler then stays where it is.
 */
export function literalPaths(paths: readonly RoutePath[]): string[] | null {
	const values: string[] = [];

	for (const path of paths) {
		if (path.kind === "unresolved") {
			return null;
		}

		if (path.node !== null && staticString(path.node) === null) {
			return null;
		}

		values.push(path.value);
	}

	return values;
}
