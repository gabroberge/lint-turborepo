import { stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { resolvedPath } from "./resolved-path";

describe(resolvedPath, () => {
	describe("when the path has segments", () => {
		it("returns the path with its node and tokenized segments", () => {
			expect.assertions(1);

			const node = stringLiteral("users/:id/*rest");

			expect(resolvedPath(node, "users/:id/*rest")).toStrictEqual({
				kind: "resolved",
				node,
				segments: [
					{ kind: "literal", value: "users" },
					{ kind: "param", value: "id" },
					{ kind: "wildcard", value: "rest" }
				],
				value: "users/:id/*rest"
			});
		});
	});

	describe("when the path is the root", () => {
		it.each(["", "/"])("returns no segment for %j", (value) => {
			expect.assertions(1);

			expect(resolvedPath(null, value)).toStrictEqual({ kind: "resolved", node: null, segments: [], value });
		});
	});
});
