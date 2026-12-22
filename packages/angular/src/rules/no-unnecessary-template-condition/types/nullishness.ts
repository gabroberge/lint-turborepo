import type { TypeScript } from "@gabroberge/typescript-ast";
import { isNullable, isOpaque, unionConstituents } from "@gabroberge/typescript-ast";
import type { Type } from "typescript";

/** Whether a value is `null` or `undefined`: always, never, or for some of its values only. */
export type Nullishness = "always" | "never" | "sometimes";

/** Whether a value of the type is `null` or `undefined`, or `null` for a type too opaque to tell. */
export function nullishness(ts: TypeScript, type: Type): Nullishness | null {
	if (isOpaque(ts, type)) {
		return null;
	}

	if (!isNullable(ts, type)) {
		return "never";
	}

	if (unionConstituents(type).every((constituent) => isNullable(ts, constituent))) {
		return "always";
	}

	return "sometimes";
}
