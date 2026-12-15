import { describe, expect, it } from "vitest";

import { stripWildcard } from "./strip-wildcard";

describe(stripWildcard, () => {
	it("removes a trailing /*", () => {
		expect.assertions(1);

		expect(stripWildcard("src/app/*")).toBe("src/app");
	});

	it("keeps any other target", () => {
		expect.assertions(1);

		expect(stripWildcard("src/app/index.ts")).toBe("src/app/index.ts");
	});
});
