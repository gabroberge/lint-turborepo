import { nextTurn } from "@gabroberge/oxlint-testing";
import { beforeEach, describe, expect, it } from "vitest";

import { analysisFor } from "./analysis-for";
import type { FileAnalysis } from "./file-analysis";

describe(analysisFor, () => {
	let first: FileAnalysis;

	beforeEach(() => {
		first = analysisFor("/root/main.ts", "a");
	});

	it("shares the analysis of the same file and content", () => {
		expect.assertions(1);

		expect(analysisFor("/root/main.ts", "a")).toBe(first);
	});

	it.each([
		["another file", "/root/other.ts", "a"],
		["changed content", "/root/main.ts", "b"]
	])("starts a new analysis for %s", (_, file, content) => {
		expect.assertions(1);

		expect(analysisFor(file, content)).not.toBe(first);
	});

	it("starts a new analysis for the same file and content in the next turn", async () => {
		expect.assertions(1);

		await nextTurn();

		expect(analysisFor("/root/main.ts", "a")).not.toBe(first);
	});
});
