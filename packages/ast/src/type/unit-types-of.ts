import type { Type } from "typescript";

import type { TypeScript } from "../typescript";
import { unionConstituents } from "./union-constituents";

/**
 * The unit types a value of `type` is one of: the literals of a union, the
 * members of an enum, `true` and `false` for `boolean`, `null` and
 * `undefined`, in the order TypeScript lists them. `null` when a constituent has more
 * than one value or none that the type tells, as `string`, an object, `any`
 * or a type parameter.
 */
export function unitTypesOf(ts: TypeScript, type: Type): readonly Type[] | null {
	const unitFlags =
		ts.TypeFlags.StringLiteral |
		ts.TypeFlags.NumberLiteral |
		ts.TypeFlags.BigIntLiteral |
		ts.TypeFlags.BooleanLiteral |
		ts.TypeFlags.Null |
		ts.TypeFlags.Undefined;
	const constituents = unionConstituents(type);

	for (const constituent of constituents) {
		if ((constituent.flags & unitFlags) === 0) {
			return null;
		}
	}

	return constituents;
}
