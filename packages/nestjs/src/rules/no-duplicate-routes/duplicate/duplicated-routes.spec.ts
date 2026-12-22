import { classMemberName } from "@gabroberge/oxlint-estree";
import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { controllerRoutes } from "../../../controller-routes";
import { duplicatedRoutes } from "./duplicated-routes";

interface DuplicateSummary {
	earlier: string | null;
	method: string;
	path: string;
}

/** The duplicated routes of a `users` controller whose body is `members`. */
function duplicates(...members: string[]): DuplicateSummary[] {
	const code = lines(
		'import { Controller, Get, Post } from "@nestjs/common";',
		'@Controller("users")',
		"class UsersController {",
		...members.map((member) => `\t${member}`),
		"}"
	);

	return visitCode<DuplicateSummary>(code, "users.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			const handlers = controllerRoutes(context.sourceCode, node)?.handlers ?? [];

			for (const duplicate of duplicatedRoutes(handlers)) {
				collect({
					earlier: classMemberName(duplicate.earlier.node),
					method: duplicate.identity.route.method,
					path: duplicate.identity.path.value
				});
			}
		}
	}));
}

describe(duplicatedRoutes, () => {
	describe("when a handler shares a route with an earlier handler", () => {
		it("returns the route of the later handler with the earlier handler", () => {
			expect.assertions(1);

			expect(duplicates('@Get(":id")', "find() {}", '@Get(":userId")', "findWithOrders() {}")).toStrictEqual([
				{ earlier: "find", method: "GET", path: ":userId" }
			]);
		});

		it("returns the first shared route of a handler with several", () => {
			expect.assertions(1);

			expect(
				duplicates(
					'@Get(["active", "archived"])',
					"find() {}",
					'@Get(["recent", "archived", "active"])',
					"findAgain() {}"
				)
			).toStrictEqual([{ earlier: "find", method: "GET", path: "archived" }]);
		});

		it("returns each later handler with the first handler of the route", () => {
			expect.assertions(1);

			expect(
				duplicates('@Get("a")', "first() {}", '@Get("a")', "second() {}", '@Get("a")', "third() {}")
			).toStrictEqual([
				{ earlier: "first", method: "GET", path: "a" },
				{ earlier: "first", method: "GET", path: "a" }
			]);
		});

		it("compares a route a reported handler adds with the handlers after it", () => {
			expect.assertions(1);

			expect(
				duplicates('@Get("a")', "first() {}", '@Get(["a", "b"])', "second() {}", '@Get("b")', "third() {}")
			).toStrictEqual([
				{ earlier: "first", method: "GET", path: "a" },
				{ earlier: "second", method: "GET", path: "b" }
			]);
		});
	});

	describe("when no handler shares a route with an earlier handler", () => {
		it.each([
			["different paths", ['@Get("a")', "first() {}", '@Get("b")', "second() {}"]],
			["different methods", ['@Get("a")', "first() {}", '@Post("a")', "second() {}"]],
			["a route repeated on one handler", ['@Get("a")', '@Get("a")', "first() {}"]],
			["a path repeated in one array", ['@Get(["a", "a"])', "first() {}"]],
			["no handler", []]
		])("returns nothing for %s", (_, members) => {
			expect.assertions(1);

			expect(duplicates(...members)).toStrictEqual([]);
		});
	});
});
