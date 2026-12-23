import { describe, expect, it } from "vitest";

import { compareText } from "./compare-text";

describe(compareText, () => {
	it("orders text by code unit, in both directions", () => {
		expect.assertions(2);

		expect(compareText("./a", "./b")).toBe(-1);
		expect(compareText("./b", "./a")).toBe(1);
	});

	it("puts uppercase before lowercase", () => {
		expect.assertions(2);

		expect(compareText("DModule", "aModule")).toBe(-1);
		expect(compareText("aModule", "DModule")).toBe(1);
	});

	it("puts a prefix before the longer text", () => {
		expect.assertions(2);

		expect(compareText("./range", "./range/end-of")).toBe(-1);
		expect(compareText("./range/end-of", "./range")).toBe(1);
	});

	it("finds equal text equal", () => {
		expect.assertions(1);

		expect(compareText("Alpha", "Alpha")).toBe(0);
	});
});
