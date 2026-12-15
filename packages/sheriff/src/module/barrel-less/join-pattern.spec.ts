import { describe, expect, it } from "vitest";

import { joinPattern } from "./join-pattern";

describe(joinPattern, () => {
	it("returns the path alone at the top", () => {
		expect.assertions(1);

		expect(joinPattern("", "src")).toBe("src");
	});

	it("joins the path below the prefix", () => {
		expect.assertions(1);

		expect(joinPattern("src", "*/data")).toBe("src/*/data");
	});
});
