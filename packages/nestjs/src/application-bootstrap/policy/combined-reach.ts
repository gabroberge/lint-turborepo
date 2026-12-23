import type { Reach } from "../model/reach";

/**
 * The reach of code that runs only when every one of `reaches` lets it: the
 * steps between an anchor and the code, or a call and what the function it
 * calls does. Two branches, of one chain or of two, make a condition. An
 * exit on the way wins over a single branch, since the chain no longer
 * always runs.
 */
export function combinedReach(reaches: readonly Reach[]): Reach {
	const branches = reaches.filter((reach) => reach.kind === "branch");
	if (branches.length > 1 || reaches.some((reach) => reach.kind === "conditional")) {
		return { kind: "conditional" };
	}

	if (reaches.some((reach) => reach.kind === "after-exit")) {
		return { kind: "after-exit" };
	}

	return branches[0] ?? { kind: "always" };
}
