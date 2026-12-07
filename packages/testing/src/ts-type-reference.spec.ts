import { describe, expect, it } from "vitest";

import { tsTypeReference } from "./ts-type-reference";

describe(tsTypeReference, () => {
	it("builds a reference to the name", () => {
		expect.assertions(1);

		expect(tsTypeReference("ResourceRef")).toStrictEqual({
			type: "TSTypeReference",
			typeName: { name: "ResourceRef", type: "Identifier" }
		});
	});
});
