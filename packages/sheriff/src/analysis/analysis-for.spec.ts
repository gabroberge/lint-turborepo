import { describe, expect, it } from "vitest";

import { analysisFor } from "./analysis-for";

describe(analysisFor, () => {
	it("shares the analysis of the same file and content", () => {
		expect.assertions(1);

		expect(analysisFor("/root/main.ts", "a")).toBe(analysisFor("/root/main.ts", "a"));
	});

	it.each([
		["another file", "/root/other.ts", "a"],
		["changed content", "/root/main.ts", "b"]
	])("starts a new analysis for %s", (_, file, content) => {
		expect.assertions(1);

		const first = analysisFor("/root/main.ts", "a");

		expect(analysisFor(file, content)).not.toBe(first);
	});
});
