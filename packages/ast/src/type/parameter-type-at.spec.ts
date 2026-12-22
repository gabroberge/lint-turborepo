import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { parameterTypeAt } from "./parameter-type-at";

const { checker, typeOf } = typed(
	lines(
		"export declare function plain(id: number, label?: string): void;",
		"export declare function rest(prefix: string, ...values: number[]): void;",
		"export declare function onlyRest(...values: boolean[]): void;",
		"export declare function nothing(): void;"
	)
);

/** The type of the parameter that receives the argument at `index` of a call of `declaration`, as TypeScript prints it. */
function parameterOf(declaration: string, index: number): string | null {
	const [signature] = typeOf(declaration).getCallSignatures();
	if (signature === undefined) {
		throw new Error(`${declaration} has no call signature`);
	}

	const type = parameterTypeAt(ts, checker, signature, index);
	if (type === null) {
		return null;
	}

	return checker.typeToString(type);
}

describe(parameterTypeAt, () => {
	it.each([
		["the first parameter", "plain", 0, "number"],
		["an optional parameter", "plain", 1, "string | undefined"],
		["a parameter before a rest", "rest", 0, "string"],
		["the first argument of a rest", "rest", 1, "number"],
		["a later argument of a rest", "rest", 4, "number"],
		["a rest that is the only parameter", "onlyRest", 2, "boolean"]
	])("gives the type of %s", (_name, declaration, index, expected) => {
		expect.assertions(1);

		expect(parameterOf(declaration, index)).toBe(expected);
	});

	it.each([
		["an argument past the parameters", "plain", 2],
		["an argument of a call without parameters", "nothing", 0]
	])("gives null for %s", (_name, declaration, index) => {
		expect.assertions(1);

		expect(parameterOf(declaration, index)).toBeNull();
	});
});
