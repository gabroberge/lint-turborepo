import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { importSpecifier } from "./import-specifier";

describe(importSpecifier, () => {
	it("builds a value import under the imported name by default", () => {
		expect.assertions(1);

		expect(importSpecifier("Injectable")).toStrictEqual({
			imported: { name: "Injectable", type: "Identifier" },
			importKind: "value",
			local: { name: "Injectable", type: "Identifier" },
			type: "ImportSpecifier"
		});
	});

	it("builds a type import", () => {
		expect.assertions(1);

		expect(importSpecifier("Provider", { importKind: "type" }).importKind).toBe("type");
	});

	it("builds a renamed import", () => {
		expect.assertions(1);

		const local = identifier("HttpController");

		expect(importSpecifier("Controller", { local }).local).toBe(local);
	});
});
