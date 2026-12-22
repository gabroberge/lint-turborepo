import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { PathSummary } from "../testing/path-summary";
import { pathSummary } from "../testing/path-summary";
import { arrayPaths } from "./array-paths";

/** The paths of the array literal of `code`. */
function paths(...code: string[]): PathSummary[] {
	return visitCode<PathSummary>(lines(...code), "users.controller.ts", (context, collect) => ({
		ArrayExpression(node) {
			for (const path of arrayPaths(context.sourceCode, node)) {
				collect(pathSummary(context.sourceCode, path));
			}
		}
	}));
}

describe(arrayPaths, () => {
	describe("when every element is a constant string", () => {
		it("returns one resolved path per element, in order", () => {
			expect.assertions(1);

			expect(paths('const ACTIVE = "active";', 'paths = [ACTIVE, ":id"];')).toStrictEqual(["active", ":id"]);
		});
	});

	describe("when an element cannot be read", () => {
		it("marks that element and resolves the others", () => {
			expect.assertions(1);

			const found = paths('import { ACTIVE } from "./paths";', 'paths = ["first", ACTIVE, ":id"];');

			expect(found).toStrictEqual(["first", { unresolved: "ACTIVE" }, ":id"]);
		});
	});

	describe("when the array spreads another", () => {
		it("marks the spread as one unresolved path", () => {
			expect.assertions(1);

			expect(paths('paths = ["first", ...others];')).toStrictEqual(["first", { unresolved: "others" }]);
		});
	});

	describe("when the array has a hole", () => {
		it("marks the hole unresolved on the array", () => {
			expect.assertions(1);

			expect(paths('paths = [, "first"];')).toStrictEqual([{ unresolved: '[, "first"]' }, "first"]);
		});
	});

	describe("when the array is empty", () => {
		it("returns one unresolved path on the array", () => {
			expect.assertions(1);

			expect(paths("paths = [];")).toStrictEqual([{ unresolved: "[]" }]);
		});
	});
});
