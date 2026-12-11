import { describe, expect, it } from "vitest";

import { compareText } from "./compare-text";

describe(compareText, () => {
	it("puts uppercase before lowercase, whatever the locale", () => {
		expect.assertions(2);

		expect(compareText("DModule", "aModule")).toBe(-1);
		expect(compareText("aModule", "DModule")).toBe(1);
	});

	it("finds equal text equal", () => {
		expect.assertions(1);

		expect(compareText("Alpha", "Alpha")).toBe(0);
	});
});
