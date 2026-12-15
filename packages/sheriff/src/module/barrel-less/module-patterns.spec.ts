import { describe, expect, it } from "vitest";

import { modulePatterns } from "./module-patterns";

describe(modulePatterns, () => {
	it("flattens nested entries and turns placeholders into wildcards", () => {
		expect.assertions(1);

		expect(
			modulePatterns({
				"libs/<lib>": ["type:lib"],
				src: { "<domain>": { data: () => "data", "feat-<name>": "feature" } }
			})
		).toStrictEqual(["libs/*", "src/*/data", "src/*/feat-*"]);
	});
});
