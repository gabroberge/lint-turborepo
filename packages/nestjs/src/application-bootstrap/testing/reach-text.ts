import type { Reach } from "../model/reach";

/** A reach as text: its kind, or `branch 1/2` for the first branch of a chain of two. */
export function reachText(reach: Reach): string {
	if (reach.kind !== "branch") {
		return reach.kind;
	}

	return `branch ${reach.index + 1}/${reach.count}`;
}
