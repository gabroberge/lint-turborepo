import {
	arrayExpression,
	callExpression,
	identifier,
	numericLiteral,
	spreadElement,
	tsAsExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { staticTableRows } from "./static-table-rows";

describe(staticTableRows, () => {
	it("returns the rows of an array table", () => {
		expect.assertions(1);

		const rows = [numericLiteral(1), arrayExpression([numericLiteral(2)])];

		expect(staticTableRows(arrayExpression(rows))).toStrictEqual(rows);
	});

	it("returns the rows of a table wrapped in as const", () => {
		expect.assertions(1);

		const rows = [numericLiteral(1), numericLiteral(2)];

		expect(staticTableRows(tsAsExpression(arrayExpression(rows)))).toStrictEqual(rows);
	});

	it("returns no rows for an empty table", () => {
		expect.assertions(1);

		expect(staticTableRows(arrayExpression())).toStrictEqual([]);
	});

	it("keeps holes as null rows", () => {
		expect.assertions(1);

		expect(staticTableRows(arrayExpression([numericLiteral(1), null]))).toStrictEqual([numericLiteral(1), null]);
	});

	it.each([
		["a missing table", undefined],
		["an identifier table", identifier("cases")],
		["a call table", callExpression(identifier("getCases"))],
		["a spread argument", spreadElement(identifier("cases"))],
		["a table with a spread row", arrayExpression([spreadElement(identifier("cases")), numericLiteral(1)])]
	])("returns null for %s", (_, table) => {
		expect.assertions(1);

		expect(staticTableRows(table)).toBeNull();
	});
});
