import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noDuplicateRoutesRule } from "./no-duplicate-routes";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-duplicate-routes";

const duplicateRoute = { messageId: "duplicateRoute", ruleId: RULE_ID };

const IMPORTS = [
	'import { All, Controller, Delete, Get, Post, Version, VERSION_NEUTRAL } from "@nestjs/common";',
	'import { USERS_ROUTE } from "./routes";'
];

/** A file with one controller under `controllerDecorator`, whose body is `members`. */
function controller(controllerDecorator: string, ...members: string[]): string {
	return lines(...IMPORTS, "", ...controllerClass("UsersController", controllerDecorator, members));
}

/** A class `name` under `controllerDecorator`, whose body is `members`. */
function controllerClass(name: string, controllerDecorator: string, members: string[]): string[] {
	return [controllerDecorator, `export class ${name} {`, ...members.map((member) => `\t${member}`), "}"];
}

/** A `users` controller with the handlers `find`, under `first`, then `findAgain`, under `second`. */
function handlers(first: string[], second: string[]): string {
	return controller('@Controller("users")', ...first, "find() {}", "", ...second, "findAgain() {}");
}

describe("no-duplicate-routes", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noDuplicateRoutesRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noDuplicateRoutesRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noDuplicateRoutesRule.meta?.fixable).toBeUndefined();
			expect(noDuplicateRoutesRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when a handler has the method, path and version of an earlier handler", () => {
		it("reports its decorator, with the route and the earlier handler, without fixing it", () => {
			expect.assertions(2);

			const code = handlers(['@Get(":id")'], ['@Get(":id")']);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...duplicateRoute,
					column: 2,
					endColumn: 13,
					line: 9,
					message:
						"`GET users/:id` is already handled by `find`, declared earlier, so it never reaches this handler."
				}
			]);
			expect(result.output).toBe(code);
		});

		it.each([
			["another parameter name", ['@Get(":id")'], ['@Get(":userId")'], "GET users/:userId"],
			["a leading and a trailing slash", ['@Get("active")'], ['@Get("/active/")'], "GET users/active"],
			["no argument against an empty path", ["@Get()"], ['@Get("")'], "GET users"],
			["no argument against a slash", ['@Post("/")'], ["@Post()"], "POST users"],
			["the method `ALL` twice", ['@All(":id")'], ['@All(":id")'], "ALL users/:id"],
			["the same version", ['@Get(":id")', '@Version("1")'], ['@Get(":id")', '@Version("1")'], "GET users/:id"],
			[
				"one version of a list",
				['@Get(":id")', '@Version(["1", "2"])'],
				['@Get(":id")', '@Version("2")'],
				"GET users/:id"
			]
		])("reports %s", (_, first, second, route) => {
			expect.assertions(1);

			expect(lint(handlers(first, second)).messages).toMatchObject([
				{
					...duplicateRoute,
					message: `\`${route}\` is already handled by \`find\`, declared earlier, so it never reaches this handler.`
				}
			]);
		});

		it("names the common path of a path array, once per handler", () => {
			expect.assertions(1);

			const code = handlers(['@Get(["active", "archived"])'], ['@Get(["recent", "archived", "active"])']);

			expect(lint(code).messages).toMatchObject([
				{
					...duplicateRoute,
					message:
						"`GET users/archived` is already handled by `find`, declared earlier, so it never reaches this handler."
				}
			]);
		});

		it("reports the decorator of the duplicated route of a handler with several", () => {
			expect.assertions(1);

			const code = handlers(['@Post("search")'], ['@Get("search")', '@Post("search")']);

			expect(lint(code).messages).toMatchObject([{ ...duplicateRoute, column: 2, endColumn: 17, line: 10 }]);
		});

		it("reports each later handler against the first one", () => {
			expect.assertions(1);

			const code = controller(
				'@Controller("users")',
				'@Get(":id")',
				"find() {}",
				'@Get(":id")',
				"findAgain() {}",
				'@Get(":id")',
				"findOnceMore() {}"
			);

			expect(lint(code).messages).toMatchObject([
				{ ...duplicateRoute, line: 8, message: expect.stringContaining("handled by `find`,") as string },
				{ ...duplicateRoute, line: 10, message: expect.stringContaining("handled by `find`,") as string }
			]);
		});

		it("reports a version the controller declares", () => {
			expect.assertions(1);

			const code = controller(
				'@Controller({ path: "users", version: "1" })',
				'@Get(":id")',
				"find() {}",
				'@Get(":id")',
				"findAgain() {}"
			);

			expect(lint(code).messages).toMatchObject([duplicateRoute]);
		});

		it.each([
			["no prefix", "@Controller()", "GET :id"],
			["a prefix that cannot be read", "@Controller({ path: USERS_ROUTE })", "GET :id"],
			["several prefixes", '@Controller(["users", "members"])', "GET users/:id"]
		])("names the route under %s", (_, controllerDecorator, route) => {
			expect.assertions(1);

			const code = controller(controllerDecorator, '@Get(":id")', "find() {}", '@Get(":id")', "findAgain() {}");

			expect(lint(code).messages).toMatchObject([
				{
					...duplicateRoute,
					message: `\`${route}\` is already handled by \`find\`, declared earlier, so it never reaches this handler.`
				}
			]);
		});
	});

	describe("when two handlers answer different routes", () => {
		it.each([
			["another method", ['@Get(":id")'], ['@Delete(":id")']],
			["`ALL` against a specific method", ['@All(":id")'], ['@Get(":id")']],
			["another path", ['@Get("active")'], ['@Get("archived")']],
			["a parameter against a literal segment", ['@Get(":id")'], ['@Get("active")']],
			["an optional parameter against a required one", ['@Get(":id?")'], ['@Get(":id")']],
			["another version", ['@Get(":id")', '@Version("1")'], ['@Get(":id")', '@Version("2")']],
			["a version against none", ['@Get(":id")', '@Version("1")'], ['@Get(":id")']]
		])("does not report %s", (_, first, second) => {
			expect.assertions(1);

			expect(lint(handlers(first, second)).messages).toStrictEqual([]);
		});
	});

	describe("when a route cannot be read", () => {
		it.each([
			["an unresolved path", ["@Get(USERS_ROUTE)"], ["@Get(USERS_ROUTE)"]],
			["an unresolved path against a resolved one", ['@Get(":id")'], ["@Get(USERS_ROUTE)"]],
			[
				"a version given as a constant",
				['@Get(":id")', "@Version(VERSION_NEUTRAL)"],
				['@Get(":id")', "@Version(VERSION_NEUTRAL)"]
			],
			[
				"a version array that cannot be read",
				['@Get(":id")', '@Version(["1", VERSION_NEUTRAL])'],
				['@Get(":id")', '@Version("1")']
			]
		])("does not report %s", (_, first, second) => {
			expect.assertions(1);

			expect(lint(handlers(first, second)).messages).toStrictEqual([]);
		});

		it("does not report under a controller argument that cannot be read, which may hold a version", () => {
			expect.assertions(1);

			const code = controller(
				"@Controller(USERS_ROUTE)",
				'@Get(":id")',
				"find() {}",
				'@Get(":id")',
				"findAgain() {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the same route is not on two handlers of one controller", () => {
		it("does not report a route repeated on one handler", () => {
			expect.assertions(1);

			const code = controller(
				'@Controller("users")',
				'@Get(["active", "active"])',
				'@Get("active")',
				"find() {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it.each([
			["the same prefix", '@Controller("users")', '@Controller("users")'],
			[
				"different hosts",
				'@Controller({ host: "admin.example.com", path: "users" })',
				'@Controller({ host: "api.example.com", path: "users" })'
			]
		])("does not report two controllers with %s", (_, first, second) => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				...controllerClass("UsersController", first, ['@Get(":id")', "find() {}"]),
				"",
				...controllerClass("MembersController", second, ['@Get(":id")', "find() {}"])
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report a class without `@Controller` of `@nestjs/common`", () => {
			expect.assertions(1);

			const code = lines(
				'import { Get } from "@nestjs/common";',
				'import { Controller } from "./decorators";',
				"",
				...controllerClass("UsersController", '@Controller("users")', [
					'@Get(":id")',
					"find() {}",
					'@Get(":id")',
					"findAgain() {}"
				])
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["the same path", handlers(['@Get(":id")'], ['@Get(":id")'])],
			["another parameter name", handlers(['@Get(":id")'], ['@Get("/:userId/")'])],
			["the same version", handlers(['@Get(":id")', '@Version("1")'], ['@Get(":id")', '@Version("1")'])]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-duplicate-routes", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["another method", handlers(['@Get(":id")'], ['@Delete(":id")'])],
			["another version", handlers(['@Get(":id")', '@Version("1")'], ['@Get(":id")', '@Version("2")'])],
			["an unresolved path", handlers(["@Get(USERS_ROUTE)"], ["@Get(USERS_ROUTE)"])],
			["`ALL` against a specific method", handlers(['@All(":id")'], ['@Get(":id")'])]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-duplicate-routes", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
