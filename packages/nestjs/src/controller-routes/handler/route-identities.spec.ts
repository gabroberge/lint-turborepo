import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { controllerRoutes } from "../controller-routes";
import { routeIdentities } from "./route-identities";

interface IdentitySummary {
	key: string;
	method: string;
	path: string;
}

/** The identities of each handler of a class under `controller`, whose body is `members`. */
function identities(controller: string, ...members: string[]): IdentitySummary[][] {
	const code = lines(
		'import { All, Controller, Get, Post, Version, VERSION_NEUTRAL } from "@nestjs/common";',
		'import { USERS_ROUTE } from "./routes";',
		controller,
		"class UsersController {",
		...members.map((member) => `\t${member}`),
		"}"
	);

	return visitCode<IdentitySummary[]>(code, "users.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			for (const handler of controllerRoutes(context.sourceCode, node)?.handlers ?? []) {
				collect(
					routeIdentities(handler).map((identity) => ({
						key: identity.key,
						method: identity.route.method,
						path: identity.path.value
					}))
				);
			}
		}
	}));
}

/** The keys of each handler of a `users` controller whose body is `members`. */
function keys(...members: string[]): string[][] {
	return identities('@Controller("users")', ...members).map((handler) => handler.map((identity) => identity.key));
}

describe(routeIdentities, () => {
	describe("when the handler has one route", () => {
		it("returns its method and its path under one key", () => {
			expect.assertions(1);

			expect(identities('@Controller("users")', '@Get(":id")', "find() {}")).toStrictEqual([
				[{ key: expect.any(String) as string, method: "GET", path: ":id" }]
			]);
		});
	});

	describe("when the handler has several routes", () => {
		it("returns one identity per path of an array", () => {
			expect.assertions(1);

			const [handler] = identities('@Controller("users")', '@Get(["active", ":id"])', "find() {}");

			expect(handler).toMatchObject([
				{ method: "GET", path: "active" },
				{ method: "GET", path: ":id" }
			]);
		});

		it("returns one identity per HTTP method decorator", () => {
			expect.assertions(1);

			const [handler] = identities('@Controller("users")', '@Get(":id")', '@Post("search")', "find() {}");

			expect(handler).toMatchObject([
				{ method: "GET", path: ":id" },
				{ method: "POST", path: "search" }
			]);
		});

		it("returns one identity per version", () => {
			expect.assertions(2);

			const [handler = []] = keys('@Get(":id")', '@Version(["1", "2"])', "find() {}");

			expect(handler).toHaveLength(2);
			expect(handler[0]).not.toBe(handler[1]);
		});
	});

	describe("when two handlers answer the same requests", () => {
		it.each([
			["the same path", '@Get(":id")', '@Get(":id")'],
			["another parameter name", '@Get(":id")', '@Get(":userId")'],
			["a leading and a trailing slash", '@Get("active")', '@Get("/active/")'],
			["no argument and an empty path", "@Get()", '@Get("")'],
			["no argument and a slash", "@Get()", '@Get("/")'],
			["the method `ALL`", '@All(":id")', '@All(":id")']
		])("gives them the same key for %s", (_, first, second) => {
			expect.assertions(1);

			const [earlier, later] = keys(first, "find() {}", second, "findAgain() {}");

			expect(later).toStrictEqual(earlier);
		});

		it("gives them the same key for the same version", () => {
			expect.assertions(1);

			const [earlier, later] = keys(
				'@Get(":id")',
				'@Version("1")',
				"find() {}",
				'@Get(":id")',
				'@Version("1")',
				"findAgain() {}"
			);

			expect(later).toStrictEqual(earlier);
		});

		it("gives them the same key for a version the controller declares", () => {
			expect.assertions(1);

			const [earlier, later] = identities(
				'@Controller({ path: "users", version: "1" })',
				'@Get(":id")',
				"find() {}",
				'@Get(":id")',
				'@Version("1")',
				"findAgain() {}"
			);

			expect(later).toStrictEqual(earlier);
		});

		it("gives them a common key for a version one of them shares", () => {
			expect.assertions(1);

			const [earlier, later = []] = keys(
				'@Get(":id")',
				'@Version(["1", "2"])',
				"find() {}",
				'@Get(":id")',
				'@Version("2")',
				"findAgain() {}"
			);

			expect(earlier).toStrictEqual(expect.arrayContaining(later));
		});
	});

	describe("when two handlers answer different requests", () => {
		it.each([
			["another method", ['@Get(":id")'], ['@Post(":id")']],
			["`ALL` against a method", ['@All(":id")'], ['@Get(":id")']],
			["another path", ['@Get("active")'], ['@Get("archived")']],
			["another version", ['@Get(":id")', '@Version("1")'], ['@Get(":id")', '@Version("2")']],
			["a version against none", ['@Get(":id")', '@Version("1")'], ['@Get(":id")']]
		])("gives them different keys for %s", (_, first, second) => {
			expect.assertions(1);

			const [earlier, later] = keys(...first, "find() {}", ...second, "findOther() {}");

			expect(later).not.toStrictEqual(earlier);
		});
	});

	describe("when a path is unresolved", () => {
		it("returns the identities of the other paths only", () => {
			expect.assertions(1);

			const [handler] = identities('@Controller("users")', '@Get([USERS_ROUTE, ":id"])', "find() {}");

			expect(handler).toMatchObject([{ method: "GET", path: ":id" }]);
		});
	});

	describe("when the prefix is unresolved", () => {
		it("still returns the identities of the handler", () => {
			expect.assertions(1);

			const [handler] = identities("@Controller({ path: USERS_ROUTE })", '@Get(":id")', "find() {}");

			expect(handler).toMatchObject([{ method: "GET", path: ":id" }]);
		});
	});

	describe("when the argument of the controller is unresolved", () => {
		it("returns no identity, since it may hold a version", () => {
			expect.assertions(1);

			expect(identities("@Controller(USERS_ROUTE)", '@Get(":id")', "find() {}")).toStrictEqual([[]]);
		});
	});

	describe("when the version is unresolved", () => {
		it.each([
			["`VERSION_NEUTRAL`", "@Version(VERSION_NEUTRAL)"],
			["an array that cannot be read", '@Version(["1", VERSION_NEUTRAL])']
		])("returns no identity for %s", (_, version) => {
			expect.assertions(1);

			expect(identities('@Controller("users")', '@Get(":id")', version, "find() {}")).toStrictEqual([[]]);
		});
	});
});
