import type { Type, TypeFlags } from "typescript";

/** Whether the type has at least one of the flags. */
export function hasFlags(type: Type, flags: TypeFlags): boolean {
	return (type.flags & flags) !== 0;
}
