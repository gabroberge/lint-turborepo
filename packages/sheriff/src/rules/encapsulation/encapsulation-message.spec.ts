import { describe, expect, it } from "vitest";

import { encapsulationMessage } from "./encapsulation-message";

describe(encapsulationMessage, () => {
	it("points to the barrel file of a barrel module", () => {
		expect.assertions(1);

		expect(encapsulationMessage("../customers/internal", { hasBarrel: true, path: "/root/src/customers" })).toBe(
			"'../customers/internal' is a deep import from a barrel module. Use the module's barrel file (index.ts) instead."
		);
	});

	it("names the file of a barrel-less module encapsulated", () => {
		expect.assertions(1);

		expect(encapsulationMessage("../orders/internal", { hasBarrel: false, path: "/root/src/orders" })).toBe(
			"'../orders/internal' cannot be imported. It is encapsulated."
		);
	});
});
