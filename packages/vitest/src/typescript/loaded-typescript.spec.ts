import ts from "typescript";
import { describe, expect, it } from "vitest";

import { loadedTypescript } from "./loaded-typescript";

describe(loadedTypescript, () => {
	describe("the instance it gives", () => {
		it("is the TypeScript the package resolves", () => {
			expect.assertions(1);

			expect(loadedTypescript().version).toBe(ts.version);
		});

		it("is the same on every call", () => {
			expect.assertions(1);

			expect(loadedTypescript()).toBe(loadedTypescript());
		});
	});
});
