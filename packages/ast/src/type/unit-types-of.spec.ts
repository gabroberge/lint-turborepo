import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { unitTypesOf } from "./unit-types-of";

const { checker, typeOf } = typed(
	lines(
		'export declare const literals: "a" | "b" | 3 | 4n;',
		'export declare const nullable: "a" | null | undefined;',
		"export declare const flag: boolean;",
		"export declare const flagOrNull: boolean | null;",
		'export enum Status { Idle = "idle", Done = "done" }',
		"export enum Level { Low, High }",
		"export const enum Mode { On, Off }",
		"export enum Single { Only }",
		"export declare const status: Status;",
		"export declare const level: Level | undefined;",
		"export declare const mode: Mode;",
		"export declare const single: Single;",
		"export declare const text: string;",
		'export declare const open: "a" | string;',
		'export declare const mixed: "a" | { b: 1 };',
		"export declare const nothing: never;",
		"export declare const anything: any;",
		"export declare const mystery: unknown;",
		'export declare const branded: "a" & { brand: 1 };',
		"export declare function generic<T>(value: T): T;"
	)
);

/** The unit types of a declaration of the source, as TypeScript prints them, or `null`. */
function units(declaration: string): string[] | null {
	const types = unitTypesOf(ts, typeOf(declaration));

	if (types === null) {
		return null;
	}

	return types.map((type) => checker.typeToString(type));
}

describe(unitTypesOf, () => {
	it.each([
		["literals of several kinds", "literals", ['"a"', '"b"', "3", "4n"]],
		["literals with null and undefined", "nullable", ["undefined", "null", '"a"']],
		["boolean", "flag", ["false", "true"]],
		["boolean with null", "flagOrNull", ["null", "false", "true"]],
		["a string enum", "status", ["Status.Idle", "Status.Done"]],
		["a numeric enum with undefined", "level", ["undefined", "Level.Low", "Level.High"]],
		["a const enum", "mode", ["Mode.On", "Mode.Off"]],
		["an enum of one member", "single", ["Single"]]
	])("gives the unit types of %s", (_name, declaration, expected) => {
		expect.assertions(1);

		expect(units(declaration)).toStrictEqual(expected);
	});

	it.each([
		["string", "text"],
		["a literal absorbed by string", "open"],
		["a literal and an object", "mixed"],
		["any", "anything"],
		["unknown", "mystery"],
		["never", "nothing"],
		["a branded literal", "branded"]
	])("gives null for %s", (_name, declaration) => {
		expect.assertions(1);

		expect(units(declaration)).toBeNull();
	});
});
