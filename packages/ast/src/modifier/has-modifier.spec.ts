import ts from "typescript";
import { describe, expect, it } from "vitest";

import { classFrom } from "../class/class-from";
import { hasModifier } from "./has-modifier";

describe(hasModifier, () => {
	it("accepts a node that carries the modifier", () => {
		expect.assertions(1);

		const [field] = classFrom(ts, "class Dto { readonly field = 1; }").members;

		expect(field !== undefined && hasModifier(ts, field, ts.SyntaxKind.ReadonlyKeyword)).toBe(true);
	});

	it("rejects a node that carries another modifier", () => {
		expect.assertions(1);

		const [field] = classFrom(ts, "class Dto { static field = 1; }").members;

		expect(field !== undefined && hasModifier(ts, field, ts.SyntaxKind.ReadonlyKeyword)).toBe(false);
	});

	it("rejects a node without modifiers", () => {
		expect.assertions(1);

		expect(hasModifier(ts, classFrom(ts, "class Dto {}"), ts.SyntaxKind.ExportKeyword)).toBe(false);
	});

	it("rejects a node that cannot have modifiers", () => {
		expect.assertions(1);

		const { name } = classFrom(ts, "class Dto {}");

		expect(name !== undefined && hasModifier(ts, name, ts.SyntaxKind.ExportKeyword)).toBe(false);
	});
});
