import { describe, expect, it } from "vitest";

import { array } from "../testing/array";
import { asConst } from "../testing/as-const";
import { call } from "../testing/call";
import { identifier } from "../testing/identifier";
import { numeric } from "../testing/numeric";
import { spread } from "../testing/spread";
import { staticTableRows } from "./static-table-rows";

describe(staticTableRows, () => {
	it("returns the rows of an array table", () => {
		expect.assertions(1);

		const rows = [numeric(1), array(numeric(2))];

		expect(staticTableRows(array(...rows))).toStrictEqual(rows);
	});

	it("returns the rows of a table wrapped in as const", () => {
		expect.assertions(1);

		const rows = [numeric(1), numeric(2)];

		expect(staticTableRows(asConst(array(...rows)))).toStrictEqual(rows);
	});

	it("returns no rows for an empty table", () => {
		expect.assertions(1);

		expect(staticTableRows(array())).toStrictEqual([]);
	});

	it("keeps holes as null rows", () => {
		expect.assertions(1);

		expect(staticTableRows(array(numeric(1), null))).toStrictEqual([numeric(1), null]);
	});

	it.each([
		["a missing table", undefined],
		["an identifier table", identifier("cases")],
		["a call table", call(identifier("getCases"))],
		["a spread argument", spread(identifier("cases"))],
		["a table with a spread row", array(spread(identifier("cases")), numeric(1))]
	])("returns null for %s", (_, table) => {
		expect.assertions(1);

		expect(staticTableRows(table)).toBeNull();
	});
});
