import { classFrom } from "@gabroberge/typescript-ast";
import type { TypeScript } from "@gabroberge/typescript-ast";
import type { ClassElement } from "typescript";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { ownedProperties } from "./owned-properties";

function fieldName(typescript: TypeScript, member: ClassElement): readonly string[] | null {
	if (typescript.isPropertyDeclaration(member)) {
		return [member.name.getText()];
	}

	return null;
}

describe(ownedProperties, () => {
	it("should collect the properties every instance member declares", () => {
		expect.assertions(1);

		expect(
			ownedProperties(ts, classFrom(ts, "class Base { first?: number; second?: number; }"), fieldName)
		).toStrictEqual(new Set(["first", "second"]));
	});

	it("should skip static members, static blocks, and empty elements", () => {
		expect.assertions(1);

		expect(
			ownedProperties(
				ts,
				classFrom(ts, "class Base { static helper(): void {} static {} ; field?: number; }"),
				fieldName
			)
		).toStrictEqual(new Set(["field"]));
	});

	it("should merge the names several members declare", () => {
		expect.assertions(1);

		expect(
			ownedProperties(ts, classFrom(ts, "class Base { first?: number; second?: number; }"), () => ["shared"])
		).toStrictEqual(new Set(["shared"]));
	});

	it("should return null when one member makes ownership unknown", () => {
		expect.assertions(1);

		expect(
			ownedProperties(ts, classFrom(ts, "class Base { field?: number; method(): void {} }"), fieldName)
		).toBeNull();
	});
});
