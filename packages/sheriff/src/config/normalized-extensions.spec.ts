import { describe, expect, it } from "vitest";

import { normalizedExtensions } from "./normalized-extensions";

describe(normalizedExtensions, () => {
	it("lowercases the extensions and keeps each once, in first-seen order", () => {
		expect.assertions(1);

		expect(normalizedExtensions(["SVG", "css", "svg", "Css"])).toStrictEqual(["svg", "css"]);
	});
});
