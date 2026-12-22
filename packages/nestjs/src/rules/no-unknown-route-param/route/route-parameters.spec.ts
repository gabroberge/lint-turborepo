import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { controllerRoutes } from "../../../controller-routes";
import type { RouteParameters } from "./route-parameters";
import { routeParameters } from "./route-parameters";

/** The parameters of the handler under `decorators`, in a controller decorated with `controller`. */
function parameters(controller: string, ...decorators: string[]): (RouteParameters | null)[] {
	const code = lines(
		'import { Controller, Get, Post } from "@nestjs/common";',
		'import { USERS_ROUTE } from "./routes";',
		controller,
		"class UsersController {",
		...decorators.map((decorator) => `\t${decorator}`),
		"\thandle() {}",
		"}"
	);

	return visitCode<RouteParameters | null>(code, "users.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			const routes = controllerRoutes(context.sourceCode, node);

			for (const handler of routes?.handlers ?? []) {
				collect(routeParameters(routes?.prefixes ?? [], handler));
			}
		}
	}));
}

describe(routeParameters, () => {
	describe("when every path is resolved", () => {
		it("returns the parameters of the prefix and of the path", () => {
			expect.assertions(1);

			expect(parameters('@Controller("orgs/:orgId/users")', '@Get(":id")')).toStrictEqual([
				{ names: ["orgId", "id"], routes: ["orgs/:orgId/users/:id"] }
			]);
		});

		it("returns no name for a route without a parameter", () => {
			expect.assertions(1);

			expect(parameters("@Controller()", "@Get()")).toStrictEqual([{ names: [], routes: ["/"] }]);
		});

		it("returns the parameters of every path of a decorator", () => {
			expect.assertions(1);

			expect(parameters('@Controller("users")', '@Get(["a/:id", "b/:slug"])')).toStrictEqual([
				{ names: ["id", "slug"], routes: ["users/a/:id", "users/b/:slug"] }
			]);
		});

		it("returns the parameters of every HTTP method decorator", () => {
			expect.assertions(1);

			expect(parameters('@Controller("users")', '@Get(":id")', '@Post(":slug")')).toStrictEqual([
				{ names: ["id", "slug"], routes: ["users/:id", "users/:slug"] }
			]);
		});

		it("returns the parameters of every prefix", () => {
			expect.assertions(1);

			expect(parameters('@Controller(["orgs/:orgId", "teams/:teamId"])', '@Get(":id")')).toStrictEqual([
				{ names: ["orgId", "teamId", "id"], routes: ["orgs/:orgId/:id", "teams/:teamId/:id"] }
			]);
		});

		it("returns a repeated name and a repeated route once", () => {
			expect.assertions(1);

			expect(parameters('@Controller("users")', '@Get(":id")', '@Post(":id")')).toStrictEqual([
				{ names: ["id"], routes: ["users/:id"] }
			]);
		});
	});

	describe("when a path cannot be known", () => {
		it.each([
			["an unresolved prefix", "@Controller(USERS_ROUTE)", '@Get(":id")'],
			["an unresolved path", '@Controller("users")', "@Get(USERS_ROUTE)"],
			["an unresolved path beside a resolved one", '@Controller("users")', '@Get([":id", USERS_ROUTE])'],
			["a prefix with an unnamed wildcard", '@Controller("files/*")', '@Get(":id")'],
			["a path with an unnamed wildcard", '@Controller("files")', '@Get(":id/*")']
		])("returns null for %s", (_, controller, decorator) => {
			expect.assertions(1);

			expect(parameters(controller, decorator)).toStrictEqual([null]);
		});
	});
});
