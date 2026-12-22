import type { Node, Type, TypeChecker, TypeFlags, TypeReference } from "typescript";

import type { TypeScript } from "../typescript";
import { hasFlags } from "./has-flags";
import { intersected } from "./intersected";
import { unionConstituents } from "./union-constituents";

/**
 * A kind of value whose conversion to a string is not useful text: a
 * function, whose text is its source code; `null` and `undefined`; an object
 * without a `toString` of its own, whose text is `[object Object]`.
 */
export type PoorStringKind = "function" | "nullish" | "object";

export interface Stringification {
	/** The kinds of poorly stringified values the type may hold. */
	poor: ReadonlySet<PoorStringKind>;
	/** Whether the type tells nothing of its values: `any`, `unknown`, or a type parameter without a constraint. */
	unknown: boolean;
}

/** The built-in classes whose `toString` the default library does not declare, though they have one at run time. */
const BUILT_INS_WITH_TO_STRING: ReadonlySet<string> = new Set(["Error", "RegExp", "URL", "URLSearchParams"]);

interface Tally {
	checker: TypeChecker;
	flags: typeof TypeFlags;
	poor: Set<PoorStringKind>;
	ts: TypeScript;
	unknown: boolean;
}

/**
 * Which kinds of values of `type` convert to a string without a useful
 * text. A union is judged member by member. An object stringifies usefully
 * when it declares or inherits a `toString` other than that of `Object`,
 * as a `Date` does, and an array by its elements: an array of strings does,
 * an array of objects does not. `null` and `undefined` are poor except as
 * an element of an array, where they stringify as nothing.
 */
export function stringificationOf(ts: TypeScript, checker: TypeChecker, type: Type): Stringification {
	const tally: Tally = { checker, flags: ts.TypeFlags, poor: new Set(), ts, unknown: false };

	tallyType(type, tally, false);

	return { poor: tally.poor, unknown: tally.unknown };
}

/** Whether the type declares or inherits a `toString` other than the one of `Object`. */
function hasOwnToString(type: Type, tally: Tally): boolean {
	const declarations = tally.checker.getPropertyOfType(type, "toString")?.declarations ?? [];

	return declarations.some((declaration) => !isObjectMember(declaration, tally.ts));
}

/** Whether the type is one of those built-in classes, or derives from one. */
function isBuiltInWithToString(type: Type, checker: TypeChecker): boolean {
	if (BUILT_INS_WITH_TO_STRING.has(type.getSymbol()?.name ?? "")) {
		return true;
	}

	if (!type.isClassOrInterface()) {
		return false;
	}

	return checker.getBaseTypes(type).some((base) => isBuiltInWithToString(base, checker));
}

/** Whether the declaration is a member of the global `Object` interface, which the default library declares. */
function isObjectMember(declaration: Node, ts: TypeScript): boolean {
	const { parent } = declaration;

	return (
		ts.isInterfaceDeclaration(parent) &&
		parent.name.text === "Object" &&
		!ts.isExternalModule(declaration.getSourceFile())
	);
}

function isPrimitive(type: Type, flags: typeof TypeFlags): boolean {
	return hasFlags(
		type,
		flags.StringLike | flags.NumberLike | flags.BigIntLike | flags.BooleanLike | flags.ESSymbolLike
	);
}

function tallyConstituent(type: Type, tally: Tally, element: boolean): void {
	const { flags } = tally;

	if (hasFlags(type, flags.Null | flags.Undefined | flags.Void)) {
		if (!element) {
			tally.poor.add("nullish");
		}

		return;
	}

	if (hasFlags(type, flags.Never)) {
		return;
	}

	if (hasFlags(type, flags.Any | flags.Unknown)) {
		tally.unknown = true;

		return;
	}

	if (isPrimitive(type, flags) || intersected(type).some((part) => isPrimitive(part, flags))) {
		return;
	}

	if (hasFlags(type, flags.Instantiable)) {
		tallyConstraint(type, tally, element);

		return;
	}

	tallyObject(type, tally);
}

/** Tally what a type parameter and its like may hold: the values of its constraint, or anything without one. */
function tallyConstraint(type: Type, tally: Tally, element: boolean): void {
	const constraint = tally.checker.getBaseConstraintOfType(type);

	if (constraint === undefined || constraint === type) {
		tally.unknown = true;

		return;
	}

	tallyType(constraint, tally, element);
}

function tallyObject(type: Type, tally: Tally): void {
	const { checker } = tally;

	if (type.getCallSignatures().length > 0 || type.getConstructSignatures().length > 0) {
		tally.poor.add("function");

		return;
	}

	if (checker.isArrayType(type) || checker.isTupleType(type)) {
		for (const element of checker.getTypeArguments(type as TypeReference)) {
			tallyType(element, tally, true);
		}

		return;
	}

	if (!hasOwnToString(type, tally) && !isBuiltInWithToString(type, checker)) {
		tally.poor.add("object");
	}
}

function tallyType(type: Type, tally: Tally, element: boolean): void {
	for (const constituent of unionConstituents(type)) {
		tallyConstituent(constituent, tally, element);
	}
}
