import type { Type, TypeChecker, TypeFlags } from "typescript";

import type { TypeScript } from "../typescript";
import { hasFlags } from "./has-flags";
import { intersected } from "./intersected";
import { unionConstituents } from "./union-constituents";

export interface Truthiness {
	/** The kinds of the falsy values of the type. */
	falsy: ReadonlySet<ValueKind>;
	/** The kinds of the truthy values of the type. */
	truthy: ReadonlySet<ValueKind>;
	/** Whether the type tells nothing of its values: `any`, `unknown`, or a type parameter without a constraint. */
	unknown: boolean;
}

/** A kind of value, by what makes it falsy: `null` and `undefined`, `false`, an empty string, `0` and `NaN`, or nothing for an object. */
export type ValueKind = "boolean" | "nullish" | "number" | "object" | "string";

interface Tally {
	checker: TypeChecker;
	falsy: Set<ValueKind>;
	flags: typeof TypeFlags;
	truthy: Set<ValueKind>;
	unknown: boolean;
}

/**
 * What a condition on a value of `type` can tell apart: the kinds of its
 * falsy values and of its truthy ones. `number | undefined` is falsy for a
 * nullish value and for a number, and truthy for a number. An object is
 * only ever truthy, and `never` holds no value.
 */
export function truthinessOf(ts: TypeScript, checker: TypeChecker, type: Type): Truthiness {
	const tally: Tally = { checker, falsy: new Set(), flags: ts.TypeFlags, truthy: new Set(), unknown: false };

	count(type, tally);

	return { falsy: tally.falsy, truthy: tally.truthy, unknown: tally.unknown };
}

function count(type: Type, tally: Tally): void {
	for (const constituent of unionConstituents(type)) {
		countConstituent(constituent, tally);
	}
}

/** Count a type that is no union. An intersection with a primitive, such as a branded string, holds the values of that primitive. */
function countConstituent(type: Type, tally: Tally): void {
	const { flags } = tally;

	if (hasFlags(type, flags.Any | flags.Unknown)) {
		tally.unknown = true;

		return;
	}

	if (hasFlags(type, flags.Never)) {
		return;
	}

	if (hasFlags(type, flags.Null | flags.Undefined | flags.Void)) {
		tally.falsy.add("nullish");

		return;
	}

	const kind = primitiveKind(type, flags);
	if (kind !== null) {
		countPrimitive(type, kind, tally);

		return;
	}

	if (hasFlags(type, flags.Instantiable)) {
		countConstraint(type, tally);

		return;
	}

	const primitive = intersected(type).find((part) => primitiveKind(part, flags) !== null);
	if (primitive !== undefined) {
		countConstituent(primitive, tally);

		return;
	}

	tally.truthy.add("object");
}

/** Count what a type parameter and its like may hold: the values of its constraint, or anything without one. */
function countConstraint(type: Type, tally: Tally): void {
	const constraint = tally.checker.getBaseConstraintOfType(type);

	if (constraint === undefined || constraint === type) {
		tally.unknown = true;

		return;
	}

	count(constraint, tally);
}

/** Count a primitive type: a literal is falsy or truthy, and any other may be both. */
function countPrimitive(type: Type, kind: ValueKind, tally: Tally): void {
	if (!hasFlags(type, tally.flags.Literal)) {
		tally.falsy.add(kind);
		tally.truthy.add(kind);

		return;
	}

	if (isFalsyLiteral(tally.checker, type)) {
		tally.falsy.add(kind);

		return;
	}

	tally.truthy.add(kind);
}

/** Whether a literal type is that of a falsy value: `false`, `""`, `0` or `0n`. A type that is no literal is not. */
function isFalsyLiteral(checker: TypeChecker, type: Type): boolean {
	if (type.isStringLiteral()) {
		return type.value === "";
	}

	if (type.isNumberLiteral()) {
		return type.value === 0;
	}

	return ["0n", "false"].includes(checker.typeToString(type));
}

/** The kind of the primitive type, or `null` for a type that is no boolean, string, number or bigint. */
function primitiveKind(type: Type, flags: typeof TypeFlags): ValueKind | null {
	if (hasFlags(type, flags.BooleanLike)) {
		return "boolean";
	}

	if (hasFlags(type, flags.StringLike)) {
		return "string";
	}

	if (hasFlags(type, flags.NumberLike | flags.BigIntLike)) {
		return "number";
	}

	return null;
}
