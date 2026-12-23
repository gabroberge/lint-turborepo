import { describe, expect, it } from "vitest";

import { compareEnglish } from "./compare-english";

describe(compareEnglish, () => {
	it.each([
		{ after: "page", before: "name" },
		{ after: "Router", before: "api" },
		{ after: "Name", before: "name" },
		{ after: "names", before: "name" }
	])("puts $before before $after", ({ after, before }) => {
		expect.assertions(2);

		expect(compareEnglish(before, after)).toBeLessThan(0);
		expect(compareEnglish(after, before)).toBeGreaterThan(0);
	});

	it("finds equal text equal", () => {
		expect.assertions(1);

		expect(compareEnglish("name", "name")).toBe(0);
	});
});
