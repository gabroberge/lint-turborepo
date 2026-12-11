import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { restElement } from "./rest-element";

describe(restElement, () => {
	it("builds a rest binding of the argument", () => {
		expect.assertions(1);

		const argument = identifier("others");

		expect(restElement(argument)).toStrictEqual({ argument, type: "RestElement" });
	});
});
