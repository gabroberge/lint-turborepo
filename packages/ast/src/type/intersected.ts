import type { Type } from "typescript";

/** The types an intersection is made of, or none for another type. */
export function intersected(type: Type): readonly Type[] {
	if (type.isIntersection()) {
		return type.types;
	}

	return [];
}
