import type { Truthiness } from "@gabroberge/typescript-ast";

/** What is wrong with a condition: it never holds, it always holds, or more than one kind of value makes it false. */
export type ConditionVerdict = "alwaysFalsy" | "alwaysTruthy" | "ambiguous";

/**
 * What is wrong with a condition on a value of that truthiness, or `null`
 * when it is a sound condition:
 *
 * - `alwaysFalsy` for a value that is only ever `null` or `undefined`;
 * - `alwaysTruthy` for a value that is never falsy and may be an object;
 * - `ambiguous` for a value that several kinds of falsy values make false,
 *   as `0` and `undefined` do for `number | undefined`.
 *
 * A type that tells nothing of its values is not judged. Neither is a
 * primitive that narrowing left always truthy or always falsy, such as
 * `true` after a check of a boolean.
 */
export function conditionVerdict(truthiness: Truthiness): ConditionVerdict | null {
	if (truthiness.unknown) {
		return null;
	}

	if (truthiness.truthy.size === 0 && truthiness.falsy.has("nullish")) {
		return "alwaysFalsy";
	}

	if (truthiness.falsy.size === 0 && truthiness.truthy.has("object")) {
		return "alwaysTruthy";
	}

	if (truthiness.falsy.size > 1) {
		return "ambiguous";
	}

	return null;
}
