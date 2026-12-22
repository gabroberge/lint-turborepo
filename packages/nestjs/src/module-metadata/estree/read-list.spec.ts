import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { MetadataList } from "../model/metadata-list";
import { readProbes } from "../testing/read-probes";
import { readList } from "./read-list";

/** The list the right-hand side of `probe = …;` holds, each element read as its source text. */
function list(code: string): MetadataList<string> | undefined {
	const [found] = readProbes([code], (sourceCode, expression) =>
		readList(expression, (element: ESTree.Expression) => sourceCode.getText(element))
	);

	return found;
}

describe(readList, () => {
	describe("when the property is not set", () => {
		it("returns a resolved empty list", () => {
			expect.assertions(1);

			expect(readList(undefined, () => "element")).toStrictEqual({ entries: [], resolved: true });
		});
	});

	describe("when the value is an array literal", () => {
		it("reads each element in order", () => {
			expect.assertions(1);

			expect(list("probe = [UsersService, createProvider()];")).toStrictEqual({
				entries: ["UsersService", "createProvider()"],
				resolved: true
			});
		});

		it("reads an empty array as a resolved empty list", () => {
			expect.assertions(1);

			expect(list("probe = [];")).toStrictEqual({ entries: [], resolved: true });
		});

		it("reads an array under a wrapper", () => {
			expect.assertions(1);

			expect(list("probe = [UsersService] as const;")).toStrictEqual({
				entries: ["UsersService"],
				resolved: true
			});
		});
	});

	describe("when the array cannot be read as a whole", () => {
		it.each([
			["a spread", "probe = [...baseProviders, UsersService, CacheService];"],
			["a hole", "probe = [UsersService, , CacheService];"]
		])("is unresolved and keeps the other elements of an array with %s", (_, code) => {
			expect.assertions(1);

			expect(list(code)).toStrictEqual({ entries: ["UsersService", "CacheService"], resolved: false });
		});

		it.each([
			["a name", "probe = providers;"],
			["a call", "probe = createProviders();"],
			["a conditional", "probe = enabled ? [UsersService] : [];"]
		])("is unresolved and empty for %s", (_, code) => {
			expect.assertions(1);

			expect(list(code)).toStrictEqual({ entries: [], resolved: false });
		});
	});
});
