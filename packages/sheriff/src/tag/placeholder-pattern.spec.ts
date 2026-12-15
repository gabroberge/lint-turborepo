import { describe, expect, it } from "vitest";

import { placeholderPattern } from "./placeholder-pattern";

describe(placeholderPattern, () => {
	it("finds every placeholder made of folder characters", () => {
		expect.assertions(1);

		expect("src/<domain>/<sub-domain>/<v2>".match(placeholderPattern())).toStrictEqual([
			"<domain>",
			"<sub-domain>"
		]);
	});

	it("returns a new expression each time", () => {
		expect.assertions(1);

		expect(placeholderPattern()).not.toBe(placeholderPattern());
	});
});
