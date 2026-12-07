import { identifier, methodDefinition, staticBlock } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { computedStaticKey } from "./computed-static-key";

describe(computedStaticKey, () => {
	describe("when the member is static and computed", () => {
		it("returns the key", () => {
			expect.assertions(1);

			const key = identifier("species");

			expect(computedStaticKey(methodDefinition(key, { computed: true, static: true }))).toBe(key);
		});
	});

	describe("when the member is a static block", () => {
		it("returns null", () => {
			expect.assertions(1);

			expect(computedStaticKey(staticBlock())).toBeNull();
		});
	});
});
