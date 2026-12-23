import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { TextInsertion } from "../import/named-import-insertion";
import { arrayPropertyInsertion } from "./array-property-insertion";

/** What makes the `imports` of the object literal of `code` end with `Added`. */
function insertion(code: string): TextInsertion | null {
	const [found] = visitCode<TextInsertion | null>(code, "index.ts", (context, collect) => ({
		ObjectExpression(node) {
			collect(arrayPropertyInsertion(context.sourceCode, node, "imports", "Added"));
		}
	}));
	if (found === undefined) {
		throw new Error("the code has no object literal");
	}

	return found;
}

/** `code` once the `imports` of its object literal end with `Added`. */
function withAdded(code: string): string {
	const found = insertion(code);
	if (found === null) {
		throw new Error("the element cannot be added");
	}

	return code.slice(0, found.position) + found.text + code.slice(found.position);
}

describe(arrayPropertyInsertion, () => {
	describe("when the property holds an array literal", () => {
		it.each([
			["after the only element", "options = { imports: [A] };", "options = { imports: [A, Added] };"],
			["after the last element", "options = { imports: [A, B] };", "options = { imports: [A, B, Added] };"],
			["before a trailing comma", "options = { imports: [A,] };", "options = { imports: [A, Added,] };"],
			["alone in an empty array", "options = { imports: [] };", "options = { imports: [Added] };"],
			[
				"after a last element in parentheses",
				"options = { imports: [A, (B)] };",
				"options = { imports: [A, (B), Added] };"
			],
			[
				"under a key written as a string",
				'options = { "imports": [A], other: 1 };',
				'options = { "imports": [A, Added], other: 1 };'
			]
		])("adds the element %s", (_, code, expected) => {
			expect.assertions(1);

			expect(withAdded(code)).toBe(expected);
		});

		it("adds the element on its own line after one written on its own line", () => {
			expect.assertions(1);

			const code = lines("options = {", "\timports: [", "\t\tA,", "", "\t\tB", "\t]", "};");

			expect(withAdded(code)).toBe(
				lines("options = {", "\timports: [", "\t\tA,", "", "\t\tB,", "\t\tAdded", "\t]", "};")
			);
		});
	});

	describe("when the object does not set the property", () => {
		it.each([
			[
				"after the last property",
				"options = { providers: [A], exports: [A] };",
				"options = { providers: [A], exports: [A], imports: [Added] };"
			],
			[
				"before a trailing comma",
				"options = { providers: [A], };",
				"options = { providers: [A], imports: [Added], };"
			]
		])("adds the property %s", (_, code, expected) => {
			expect.assertions(1);

			expect(withAdded(code)).toBe(expected);
		});

		it("adds the property on its own line after one written on its own line", () => {
			expect.assertions(1);

			const code = lines("options = {", "\tproviders: [A]", "};");

			expect(withAdded(code)).toBe(lines("options = {", "\tproviders: [A],", "\timports: [Added]", "};"));
		});
	});

	describe("when the edit cannot be read from the object", () => {
		it.each([
			["a property set to a name", "options = { imports: shared };"],
			["a property set to an array under a type assertion", "options = { imports: [A] as const };"],
			["an object with a spread", "options = { ...base, providers: [A] };"],
			["an object with a computed key", "options = { [key]: [A] };"],
			["an object with a method", "options = { providers: [A], build() {} };"],
			["an object without properties", "options = {};"]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(insertion(code)).toBeNull();
		});
	});
});
