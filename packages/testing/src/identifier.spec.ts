import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";

describe(identifier, () => {
	it("builds an identifier node with the name", () => {
		expect.assertions(1);

		expect(identifier("Controller")).toStrictEqual({ name: "Controller", type: "Identifier" });
	});
});
