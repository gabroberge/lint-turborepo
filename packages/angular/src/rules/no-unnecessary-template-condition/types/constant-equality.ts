import type { TypeScript } from "@gabroberge/typescript-ast";
import { isOpaque, unionConstituents } from "@gabroberge/typescript-ast";
import type { Type, TypeChecker } from "typescript";

type Nullish = "null" | "undefined";

interface NullishSide {
	nullish: Nullish;
	other: Type;
}

/**
 * Whether values of the two types are always equal, never equal, or `null`
 * when that depends on the values. It is decided in two cases only:
 * - one type is `null` or `undefined` alone, and the other is always or
 *   never that value, or with `loose` (`==`, `!=`) either of the two;
 * - both types are the same single literal, such as `"edit"` or `false`.
 *
 * Types that do not overlap are left to TypeScript, which rejects their
 * comparison.
 */
export function constantEquality(
	ts: TypeScript,
	checker: TypeChecker,
	loose: boolean,
	left: Type,
	right: Type
): boolean | null {
	if (isOpaque(ts, left) || isOpaque(ts, right)) {
		return null;
	}

	const side = nullishSide(ts, left, right);
	if (side !== null) {
		return nullishEquality(ts, side, loose);
	}

	const value = literalValue(ts, checker, left);
	if (value !== null && value === literalValue(ts, checker, right)) {
		return true;
	}

	return null;
}

/** The single value of a literal type, written so that values of different kinds differ, or `null` for another type. */
function literalValue(ts: TypeScript, checker: TypeChecker, type: Type): string | null {
	if (type.isStringLiteral()) {
		return JSON.stringify(type.value);
	}

	if (type.isNumberLiteral()) {
		return String(type.value);
	}

	if ((type.flags & (ts.TypeFlags.BooleanLiteral | ts.TypeFlags.BigIntLiteral)) !== 0) {
		return checker.typeToString(type);
	}

	return null;
}

/** Whether every value of the other type equals the nullish one, none does, or `null` when some do. */
function nullishEquality(ts: TypeScript, side: NullishSide, loose: boolean): boolean | null {
	const constituents = unionConstituents(side.other);
	const matches = (constituent: Type): boolean => {
		const nullish = nullishOf(ts, constituent);

		return (loose && nullish !== null) || nullish === side.nullish;
	};

	if (constituents.every(matches)) {
		return true;
	}

	if (!constituents.some(matches)) {
		return false;
	}

	return null;
}

/** The nullish value a type that is no union holds, `void` being `undefined`, or `null` for another type. */
function nullishOf(ts: TypeScript, type: Type): Nullish | null {
	if ((type.flags & ts.TypeFlags.Null) !== 0) {
		return "null";
	}

	if ((type.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Void)) !== 0) {
		return "undefined";
	}

	return null;
}

/** The operand whose type is `null` or `undefined` alone, preferring the right one, and the type of the other. */
function nullishSide(ts: TypeScript, left: Type, right: Type): NullishSide | null {
	const rightNullish = nullishOf(ts, right);
	if (rightNullish !== null && !right.isUnion()) {
		return { nullish: rightNullish, other: left };
	}

	const leftNullish = nullishOf(ts, left);
	if (leftNullish !== null && !left.isUnion()) {
		return { nullish: leftNullish, other: right };
	}

	return null;
}
