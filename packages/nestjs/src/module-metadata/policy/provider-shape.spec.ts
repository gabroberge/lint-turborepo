import { describe, expect, it } from "vitest";

import { providerShape } from "./provider-shape";

const PROVIDE = { key: "provide" };
const USE_CLASS = { key: "useClass" };
const USE_VALUE = { key: "useValue" };
const SCOPE = { key: "scope" };

describe(providerShape, () => {
	describe("when the object is a provider that can be read", () => {
		it("gives its provide property and the way it supplies its token", () => {
			expect.assertions(1);

			expect(providerShape([PROVIDE, USE_CLASS, SCOPE], 3)).toStrictEqual({ provide: PROVIDE, use: "useClass" });
		});
	});

	describe("when the object is not a provider that can be read", () => {
		it("returns null for a property that is not static", () => {
			expect.assertions(1);

			expect(providerShape([PROVIDE, USE_CLASS], 3)).toBeNull();
		});

		it("returns null without provide", () => {
			expect.assertions(1);

			expect(providerShape([USE_CLASS], 1)).toBeNull();
		});

		it("returns null without a way to supply the token", () => {
			expect.assertions(1);

			expect(providerShape([PROVIDE, SCOPE], 2)).toBeNull();
		});

		it("returns null for two ways to supply the token", () => {
			expect.assertions(1);

			expect(providerShape([PROVIDE, USE_CLASS, USE_VALUE], 3)).toBeNull();
		});
	});
});
