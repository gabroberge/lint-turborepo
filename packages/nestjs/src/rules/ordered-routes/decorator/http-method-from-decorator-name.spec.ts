import { describe, expect, it } from "vitest";

import { httpMethodFromDecoratorName } from "./http-method-from-decorator-name";

describe(httpMethodFromDecoratorName, () => {
	describe("http decorator exports", () => {
		it.each([
			{ exported: "All", method: "ALL" },
			{ exported: "Delete", method: "DELETE" },
			{ exported: "Get", method: "GET" },
			{ exported: "Head", method: "HEAD" },
			{ exported: "Options", method: "OPTIONS" },
			{ exported: "Patch", method: "PATCH" },
			{ exported: "Post", method: "POST" },
			{ exported: "Put", method: "PUT" },
			{ exported: "QueryMethod", method: "QUERY" },
			{ exported: "Search", method: "SEARCH" }
		] as const)("maps $exported to $method", ({ exported, method }) => {
			expect.assertions(1);

			expect(httpMethodFromDecoratorName(exported)).toBe(method);
		});
	});

	describe("other exports", () => {
		it("rejects an export that is not an HTTP method decorator", () => {
			expect.assertions(1);

			expect(httpMethodFromDecoratorName("Controller")).toBeNull();
		});
	});
});
