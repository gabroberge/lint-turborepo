import { describe, expect, it } from "vitest";

import { providerUse } from "./provider-use";

describe(providerUse, () => {
	describe("when the object has one way to supply its token", () => {
		it.each(["useClass", "useExisting", "useFactory", "useValue"] as const)("gives %s", (use) => {
			expect.assertions(1);

			expect(providerUse(["provide", use, "scope"])).toBe(use);
		});
	});

	describe("when the object has none or several", () => {
		it("returns null without any", () => {
			expect.assertions(1);

			expect(providerUse(["provide", "inject"])).toBeNull();
		});

		it("returns null for two of them", () => {
			expect.assertions(1);

			expect(providerUse(["provide", "useClass", "useValue"])).toBeNull();
		});

		it("returns null for one of them written twice", () => {
			expect.assertions(1);

			expect(providerUse(["provide", "useClass", "useClass"])).toBeNull();
		});
	});
});
