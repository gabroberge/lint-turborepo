import {
	identifier,
	memberExpression,
	parenthesizedExpression,
	tsAsExpression,
	tsInstantiationExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { extendsArray } from "./extends-array";

describe(extendsArray, () => {
	it("should recognize a direct Array identifier", () => {
		expect.assertions(1);

		expect(extendsArray(identifier("Array"))).toBe(true);
	});

	it("should recognize Array<T> instantiation", () => {
		expect.assertions(1);

		expect(extendsArray(tsInstantiationExpression(identifier("Array")))).toBe(true);
	});

	it("should recognize a parenthesized Array identifier", () => {
		expect.assertions(1);

		expect(extendsArray(parenthesizedExpression(identifier("Array")))).toBe(true);
	});

	it("should recognize Array after a type assertion", () => {
		expect.assertions(1);

		expect(extendsArray(tsAsExpression(identifier("Array")))).toBe(true);
	});

	it("should reject a different identifier", () => {
		expect.assertions(1);

		expect(extendsArray(identifier("Map"))).toBe(false);
	});

	it("should reject a missing super class", () => {
		expect.assertions(1);

		expect(extendsArray(null)).toBe(false);
	});

	it("should reject a member access such as globalThis.Array", () => {
		expect.assertions(1);

		expect(extendsArray(memberExpression(identifier("globalThis"), identifier("Array")))).toBe(false);
	});
});
