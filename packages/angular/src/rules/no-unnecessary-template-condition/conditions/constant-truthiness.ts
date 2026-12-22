import type { Truthiness } from "@gabroberge/typescript-ast";

/** The outcome a condition always has: it never holds, or it always holds. */
export type ConstantTruthiness = "alwaysFalsy" | "alwaysTruthy";

/**
 * The outcome a condition on a value of that truthiness always has, or
 * `null` when it may have both. A type that tells nothing of its values is
 * not judged, and neither is `never`, which holds none.
 */
export function constantTruthiness(truthiness: Truthiness): ConstantTruthiness | null {
	if (truthiness.unknown) {
		return null;
	}

	if (truthiness.falsy.size === 0 && truthiness.truthy.size > 0) {
		return "alwaysTruthy";
	}

	if (truthiness.truthy.size === 0 && truthiness.falsy.size > 0) {
		return "alwaysFalsy";
	}

	return null;
}
