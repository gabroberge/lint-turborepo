import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { spreadElement } from "./spread-element";

describe(spreadElement, () => {
	it("builds a spread of the argument", () => {
		expect.assertions(1);

		const argument = identifier("rows");

		expect(spreadElement(argument)).toStrictEqual({ argument, type: "SpreadElement" });
	});
});
