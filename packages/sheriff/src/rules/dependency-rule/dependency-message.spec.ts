import { describe, expect, it } from "vitest";

import { dependencyMessage } from "./dependency-message";

describe(dependencyMessage, () => {
	it("names both modules relative to the root, the tag and the imported tags", () => {
		expect.assertions(1);

		expect(dependencyMessage("/root", "/root/src/orders", "/root/src/customers", "domain:orders", ["a", "b"])).toBe(
			"module /src/orders cannot access /src/customers. Tag domain:orders has no clearance for tags a, b"
		);
	});
});
