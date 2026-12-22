import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { RouteSummary } from "../testing/route-summary";
import { routeSummary } from "../testing/route-summary";
import { handlerRoutes } from "./handler-routes";

/** The routes of the method of `code` decorated with `decorators`. */
function routes(...decorators: string[]): RouteSummary[][] {
	const code = lines(
		'import { Get, HttpCode, Post } from "@nestjs/common";',
		"class UsersController {",
		...decorators.map((decorator) => `\t${decorator}`),
		"\thandle() {}",
		"}"
	);

	return visitCode<RouteSummary[]>(code, "users.controller.ts", (context, collect) => ({
		MethodDefinition(node) {
			collect(handlerRoutes(context.sourceCode, node).map((route) => routeSummary(context.sourceCode, route)));
		}
	}));
}

describe(handlerRoutes, () => {
	describe("when the method has HTTP method decorators", () => {
		it("returns one route per decorator, in source order", () => {
			expect.assertions(1);

			expect(routes('@Get("active")', "@HttpCode(200)", "@Post()")).toStrictEqual([
				[
					{ method: "GET", paths: ["active"] },
					{ method: "POST", paths: [""] }
				]
			]);
		});
	});

	describe("when the method has no HTTP method decorator", () => {
		it.each([
			["another decorator", ["@HttpCode(200)"]],
			["no decorator", []]
		])("returns no route for %s", (_, decorators) => {
			expect.assertions(1);

			expect(routes(...decorators)).toStrictEqual([[]]);
		});
	});
});
