import { describe, expect, it } from "vitest";

import { wildcardPrefix } from "./wildcard-prefix";

describe(wildcardPrefix, () => {
	it("returns the prefix of a wildcard alias", () => {
		expect.assertions(1);

		expect(wildcardPrefix("@app/*")).toBe("@app");
	});

	it("returns undefined for an exact alias", () => {
		expect.assertions(1);

		expect(wildcardPrefix("@app")).toBeUndefined();
	});
});
