import { describe, expect, it } from "vitest";

import { arrowFunctionExpression } from "./arrow-function-expression";
import { identifier } from "./identifier";

describe(arrowFunctionExpression, () => {
	it("builds an arrow function with no parameters and an empty block body by default", () => {
		expect.assertions(1);

		expect(arrowFunctionExpression()).toStrictEqual({
			async: false,
			body: { body: [], type: "BlockStatement" },
			expression: false,
			generator: false,
			params: [],
			type: "ArrowFunctionExpression"
		});
	});

	it("marks an expression body", () => {
		expect.assertions(2);

		const body = identifier("value");
		const arrow = arrowFunctionExpression(body);

		expect(arrow.body).toBe(body);
		expect(arrow.expression).toBe(true);
	});

	it("applies the overrides", () => {
		expect.assertions(2);

		const param = identifier("value");
		const arrow = arrowFunctionExpression(undefined, { async: true, params: [param] });

		expect(arrow.async).toBe(true);
		expect(arrow.params).toStrictEqual([param]);
	});
});
