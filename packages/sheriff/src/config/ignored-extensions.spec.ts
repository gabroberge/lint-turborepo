import { describe, expect, it } from "vitest";

import { defaultIgnoreFileExtensions } from "./default-ignore-file-extensions";
import { ignoredExtensions } from "./ignored-extensions";

describe(ignoredExtensions, () => {
	describe("unset", () => {
		it("returns the defaults", () => {
			expect.assertions(1);

			expect(ignoredExtensions(undefined)).toStrictEqual(defaultIgnoreFileExtensions);
		});
	});

	describe("list", () => {
		it("replaces the defaults, normalized", () => {
			expect.assertions(1);

			expect(ignoredExtensions(["GQL", "gql"])).toStrictEqual(["gql"]);
		});
	});

	describe("function", () => {
		it("derives the list from the defaults, normalized", () => {
			expect.assertions(1);

			expect(ignoredExtensions((defaults) => [...defaults.slice(0, 1), "GQL"])).toStrictEqual(["svg", "gql"]);
		});
	});
});
