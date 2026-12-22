import { describe, expect, it } from "vitest";

import { componentList } from "./component-list";

describe(componentList, () => {
	it("gives a single component in backticks", () => {
		expect.assertions(1);

		expect(componentList(["First"])).toBe("`First`");
	});

	it("separates several components with commas", () => {
		expect.assertions(1);

		expect(componentList(["First", "Second"])).toBe("`First`, `Second`");
	});
});
