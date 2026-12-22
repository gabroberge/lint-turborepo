import type { Type } from "typescript";

/** The types a value of `type` may have: the constituents of a union, or the type itself. */
export function unionConstituents(type: Type): readonly Type[] {
	if (type.isUnion()) {
		return type.types;
	}

	return [type];
}
