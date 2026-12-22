import { describe, expect, it } from "vitest";

import type { InjectionScope } from "./injection-scope";
import { scopeOfProperties } from "./scope-of-properties";

interface OptionProperty {
	key: string;
	value: InjectionScope;
}

const DURABLE: OptionProperty = { key: "durable", value: "transient" };
const SCOPE: OptionProperty = { key: "scope", value: "request" };

/** The scope of an object written with `written` properties, each reading as its `value`. */
function scope(properties: readonly OptionProperty[], written: number): InjectionScope {
	return scopeOfProperties(properties, written, (property) => property.value);
}

describe(scopeOfProperties, () => {
	describe("when every property of the object is static", () => {
		it("gives what the scope property reads as", () => {
			expect.assertions(1);

			expect(scope([DURABLE, SCOPE], 2)).toBe("request");
		});

		it("gives the default scope without a scope property", () => {
			expect.assertions(1);

			expect(scope([DURABLE], 1)).toBe("default");
		});
	});

	describe("when the object has a property that is not static", () => {
		it("gives unknown", () => {
			expect.assertions(1);

			expect(scope([SCOPE], 2)).toBe("unknown");
		});
	});
});
