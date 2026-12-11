import { describe, expect, it } from "vitest";

import { sortedKeys } from "./sorted-keys";

describe(sortedKeys, () => {
	it("lists the keys whose order Angular ignores", () => {
		expect.assertions(1);

		expect(sortedKeys("Directive", false)).toStrictEqual(["inputs", "outputs"]);
	});

	it("adds the order-sensitive keys when asked", () => {
		expect.assertions(1);

		expect(sortedKeys("NgModule", true)).toStrictEqual([
			"bootstrap",
			"declarations",
			"entryComponents",
			"exports",
			"schemas",
			"imports",
			"providers"
		]);
	});

	it("has no keys for another decorator", () => {
		expect.assertions(1);

		expect(sortedKeys("Pipe", true)).toStrictEqual([]);
	});
});
