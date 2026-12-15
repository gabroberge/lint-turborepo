import { describe, expect, it } from "vitest";

import { moduleOf } from "./module-of";

describe(moduleOf, () => {
	const root = { hasBarrel: false, path: "/root" };
	const customers = { hasBarrel: true, path: "/root/src/customers" };
	const internal = { hasBarrel: false, path: "/root/src/customers/internal" };
	const modules = [root, internal, customers];

	it("returns the longest module containing the file", () => {
		expect.assertions(1);

		expect(moduleOf(modules, "/root/src/customers/internal/repository.ts")).toBe(internal);
	});

	it("falls back to the root module", () => {
		expect.assertions(1);

		expect(moduleOf(modules, "/root/src/main.ts")).toBe(root);
	});

	it("compares paths as text, like Sheriff", () => {
		expect.assertions(1);

		expect(moduleOf(modules, "/root/src/customers-legacy/main.ts")).toBe(customers);
	});

	it("throws for a file outside every module", () => {
		expect.assertions(1);

		expect(() => moduleOf(modules, "/elsewhere/main.ts")).toThrow("findClosestModule for /elsewhere/main.ts");
	});
});
