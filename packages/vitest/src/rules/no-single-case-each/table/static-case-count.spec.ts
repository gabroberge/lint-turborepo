import {
	arrayExpression,
	callExpression,
	identifier,
	numericLiteral,
	spreadElement,
	tsAsExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { staticCaseCount } from "./static-case-count";

describe(staticCaseCount, () => {
	it("returns 1 for a one-element array", () => {
		expect.assertions(1);

		expect(staticCaseCount(arrayExpression([numericLiteral(1)]))).toBe(1);
	});

	it("returns 1 for a one-row nested array", () => {
		expect.assertions(1);

		expect(staticCaseCount(arrayExpression([arrayExpression([numericLiteral(42)])]))).toBe(1);
	});

	it("returns 1 for a table wrapped in as const", () => {
		expect.assertions(1);

		expect(staticCaseCount(tsAsExpression(arrayExpression([numericLiteral(1)])))).toBe(1);
	});

	it("returns 0 for an empty array", () => {
		expect.assertions(1);

		expect(staticCaseCount(arrayExpression())).toBe(0);
	});

	it("returns the element count for several cases", () => {
		expect.assertions(1);

		expect(staticCaseCount(arrayExpression([numericLiteral(1), numericLiteral(2)]))).toBe(2);
	});

	it("returns null for an identifier table", () => {
		expect.assertions(1);

		expect(staticCaseCount(identifier("cases"))).toBeNull();
	});

	it("returns null for a function-call table", () => {
		expect.assertions(1);

		expect(staticCaseCount(callExpression(identifier("getCases")))).toBeNull();
	});

	it("returns null for a spread argument", () => {
		expect.assertions(1);

		expect(staticCaseCount(spreadElement(identifier("cases")))).toBeNull();
	});

	it("returns null for a spread inside the array", () => {
		expect.assertions(1);

		expect(staticCaseCount(arrayExpression([spreadElement(identifier("cases"))]))).toBeNull();
	});

	it("returns null when the table is missing", () => {
		expect.assertions(1);

		expect(staticCaseCount(undefined)).toBeNull();
	});
});
