import { classFrom } from "@gabroberge/typescript-ast";
import type { PropertyName } from "typescript";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { declaredProperty } from "./declared-property";

function memberName(member: string): PropertyName {
	const name = classFrom(ts, `class Base { ${member} }`).members[0]?.name;
	if (name === undefined) {
		throw new Error(`No named member in: ${member}`);
	}

	return name;
}

describe(declaredProperty, () => {
	it("should declare an identifier name", () => {
		expect.assertions(1);

		expect(declaredProperty(ts, memberName("field?: number;"))).toStrictEqual(["field"]);
	});

	it("should declare a string or numeric literal name", () => {
		expect.assertions(2);

		expect(declaredProperty(ts, memberName("'quoted'?: number;"))).toStrictEqual(["quoted"]);
		expect(declaredProperty(ts, memberName("1?: number;"))).toStrictEqual(["1"]);
	});

	it("should declare nothing for a private name", () => {
		expect.assertions(1);

		expect(declaredProperty(ts, memberName("#hidden?: number;"))).toStrictEqual([]);
	});

	it("should return null for a computed name", () => {
		expect.assertions(1);

		expect(declaredProperty(ts, memberName("['computed']?: number;"))).toBeNull();
	});
});
