import type { TypeScript } from "@gabroberge/typescript-ast";
import { isOpaque, unionConstituents } from "@gabroberge/typescript-ast";
import type { Type } from "typescript";

/**
 * Whether a value of the type may be `NaN`, which is not equal to itself: a
 * `number` that is no literal, a branded one included, or a type too opaque
 * to tell.
 */
export function mayBeNaN(ts: TypeScript, type: Type): boolean {
	if (isOpaque(ts, type)) {
		return true;
	}

	return unionConstituents(type).some((constituent) => {
		if (constituent.isIntersection()) {
			return constituent.types.some((part) => mayBeNaN(ts, part));
		}

		return (constituent.flags & ts.TypeFlags.Number) !== 0;
	});
}
