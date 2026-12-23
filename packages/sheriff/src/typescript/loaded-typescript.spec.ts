import ts from "typescript";
import { describe, expect, it } from "vitest";

import { loadedTypescript } from "./loaded-typescript";

describe(loadedTypescript, () => {
	it("gives the TypeScript the package resolves", () => {
		expect.assertions(1);

		expect(loadedTypescript().version).toBe(ts.version);
	});

	it("gives the same instance on every call", () => {
		expect.assertions(1);

		expect(loadedTypescript()).toBe(loadedTypescript());
	});
});
