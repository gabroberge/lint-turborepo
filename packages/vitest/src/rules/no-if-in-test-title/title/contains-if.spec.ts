import {
	identifier,
	parenthesizedExpression,
	stringLiteral,
	templateLiteral,
	tsAsExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { titleContainsIf } from "./contains-if";

describe(titleContainsIf, () => {
	describe("standalone word", () => {
		it.each(["if", "If", "IF", "iF"])("should match %s as a token", (word) => {
			expect.assertions(1);

			expect(titleContainsIf(stringLiteral(`returns false ${word} the value is invalid`))).toBe(true);
		});
	});

	describe("embedded letters", () => {
		it.each(["diff", "verify", "iff"])("should ignore %s", (word) => {
			expect.assertions(1);

			expect(titleContainsIf(stringLiteral(`should ${word} the result`))).toBe(false);
		});
	});

	describe("template title", () => {
		it("should match a static cooked segment", () => {
			expect.assertions(1);

			const title = "returns false if the value is invalid";

			expect(titleContainsIf(templateLiteral(title, title))).toBe(true);
		});

		it("should ignore a token that exists only in an interpolation", () => {
			expect.assertions(1);

			expect(titleContainsIf(templateLiteral("accepts ", "accepts ", [identifier("name")]))).toBe(false);
		});
	});

	describe("wrapped title", () => {
		it("should match a parenthesized literal", () => {
			expect.assertions(1);

			const parenthesized = parenthesizedExpression(stringLiteral("returns false if the value is invalid"));

			expect(titleContainsIf(parenthesized)).toBe(true);
		});

		it("should match an as-const literal", () => {
			expect.assertions(1);

			const asConstLiteral = tsAsExpression(stringLiteral("returns false if the value is invalid"));

			expect(titleContainsIf(asConstLiteral)).toBe(true);
		});
	});

	describe("unreadable title", () => {
		it("should ignore an identifier", () => {
			expect.assertions(1);

			expect(titleContainsIf(identifier("SomeClass"))).toBe(false);
		});
	});
});
