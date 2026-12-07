import { describe, expect, it } from "vitest";

import { arrayExpression } from "./array-expression";
import { identifier } from "./identifier";

describe(arrayExpression, () => {
	it("builds an empty array by default", () => {
		expect.assertions(1);

		expect(arrayExpression()).toStrictEqual({ elements: [], type: "ArrayExpression" });
	});

	it("keeps the elements, holes included", () => {
		expect.assertions(1);

		const element = identifier("value");

		expect(arrayExpression([element, null]).elements).toStrictEqual([element, null]);
	});
});
