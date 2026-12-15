import { describe, expect, it } from "vitest";

import type { DependencyCheckContext } from "../../config";
import { violatingTag } from "./violating-tag";

describe(violatingTag, () => {
	const context: DependencyCheckContext = {
		fromFilePath: "/root/src/a/main.ts",
		fromModulePath: "/root/src/a",
		toFilePath: "/root/src/b",
		toModulePath: "/root/src/b"
	};
	const depRules = { "name:*": [], "type:feature": "*" };

	it("returns the first importing tag without clearance", () => {
		expect.assertions(1);

		expect(violatingTag(["type:feature", "name:pay", "name:report"], ["data"], depRules, context)).toBe("name:pay");
	});

	it("returns undefined when every tag has clearance", () => {
		expect.assertions(1);

		expect(violatingTag(["type:feature"], ["data"], depRules, context)).toBeUndefined();
	});
});
