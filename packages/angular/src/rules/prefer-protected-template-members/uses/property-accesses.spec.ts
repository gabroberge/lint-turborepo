import { describe, expect, it } from "vitest";

import { fixtureContext } from "../testing/fixture-context";
import { propertyAccesses } from "./property-accesses";

describe(propertyAccesses, { timeout: 60_000 }, () => {
	it("gives the accesses of a name in every file of the project", () => {
		expect.assertions(1);

		const files = propertyAccesses(fixtureContext("cart.ts", "Cart"))
			.get("checkout")
			?.map((name) => name.getSourceFile().fileName.split("/").pop());

		expect(files).toStrictEqual(["checkout.ts"]);
	});

	it("reads the files once per program", () => {
		expect.assertions(1);

		expect(propertyAccesses(fixtureContext("cart.ts", "Cart"))).toBe(
			propertyAccesses(fixtureContext("panel.ts", "Panel"))
		);
	});

	it("gives nothing for a name no file accesses", () => {
		expect.assertions(1);

		expect(propertyAccesses(fixtureContext("cart.ts", "Cart")).get("missing")).toBeUndefined();
	});
});
