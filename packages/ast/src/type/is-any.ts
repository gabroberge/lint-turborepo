import type { Type, TypeChecker } from "typescript";

/**
 * Whether the type is the `any` that code writes or inherits from an untyped
 * source. The type TypeScript gives what it could not resolve, such as an
 * undeclared name, also prints as `any` and carries its flag, but is not it:
 * a compile error already reports that name.
 */
export function isAny(checker: TypeChecker, type: Type): boolean {
	return type === checker.getAnyType();
}
