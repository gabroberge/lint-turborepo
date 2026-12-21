import { describe, expect, it } from "vitest";

import { privateIdentifier } from "./private-identifier";

describe(privateIdentifier, () => {
	it("builds a private identifier node with the name, without the #", () => {
		expect.assertions(1);

		expect(privateIdentifier("router")).toStrictEqual({ name: "router", type: "PrivateIdentifier" });
	});
});
