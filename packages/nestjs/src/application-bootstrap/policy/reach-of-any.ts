import type { BranchReach, Reach } from "../model/reach";

export type AnyReach = "after-exit" | "always" | "conditional" | "never";

/**
 * Whether one of several pieces of code runs whenever their anchor does,
 * given the reach of each:
 * - `always`: one of them always runs, or every branch of an `if` / `else`
 *   chain holds one;
 * - `after-exit`: none always runs, and one comes after a possible exit;
 * - `conditional`: each runs under a condition;
 * - `never`: there is none.
 */
export function reachOfAny(reaches: readonly Reach[]): AnyReach {
	if (reaches.length === 0) {
		return "never";
	}

	const branches = reaches.filter((reach) => reach.kind === "branch");
	if (reaches.some((reach) => reach.kind === "always") || fillsChain(branches)) {
		return "always";
	}

	if (reaches.some((reach) => reach.kind === "after-exit")) {
		return "after-exit";
	}

	return "conditional";
}

function fillsChain(branches: readonly BranchReach[]): boolean {
	const filled = new Map<number, Set<number>>();

	for (const branch of branches) {
		const indexes = filled.get(branch.statement) ?? new Set<number>();
		indexes.add(branch.index);
		filled.set(branch.statement, indexes);

		if (indexes.size === branch.count) {
			return true;
		}
	}

	return false;
}
