import { describe, expect, it } from "vitest";

import { aliasBase } from "./alias-base";

describe(aliasBase, () => {
	it("returns the baseUrl", () => {
		expect.assertions(1);

		expect(aliasBase("src")).toBe("src");
	});

	it.each([[undefined], [""]])("falls back to the config's directory for %j", (baseUrl) => {
		expect.assertions(1);

		expect(aliasBase(baseUrl)).toBe("./");
	});
});
