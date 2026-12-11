import { describe, expect, it } from "vitest";

import { arrayPattern } from "./array-pattern";
import { identifier } from "./identifier";

describe(arrayPattern, () => {
	it("builds an empty pattern by default", () => {
		expect.assertions(1);

		expect(arrayPattern()).toStrictEqual({ elements: [], type: "ArrayPattern" });
	});

	it("keeps the elements and holes", () => {
		expect.assertions(1);

		const elements = [null, identifier("second")];

		expect(arrayPattern(elements)).toStrictEqual({ elements, type: "ArrayPattern" });
	});
});
