import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noUnknownRouteParamRule } from "./no-unknown-route-param";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-unknown-route-param";

const unknownParam = { messageId: "unknownParam", ruleId: RULE_ID };
const noRouteParam = { messageId: "noRouteParam", ruleId: RULE_ID };
const colonInName = { messageId: "colonInName", ruleId: RULE_ID };

const IMPORTS = [
	'import { Controller, Get, Param, ParseIntPipe, Post } from "@nestjs/common";',
	'import { MessagePattern } from "@nestjs/microservices";',
	'import { USERS_ROUTE } from "./routes";'
];

/** A class under `controllerDecorator` whose method `find` has `decorators` and `parameters`. */
function controller(controllerDecorator: string, decorators: string[], parameters: string): string {
	return lines(
		...IMPORTS,
		"",
		controllerDecorator,
		"export class UsersController {",
		...decorators.map((decorator) => `\t${decorator}`),
		`\tfind(${parameters}) {}`,
		"}"
	);
}

/** A `users` controller whose handler at `path` reads `@Param(name)`. */
function reading(name: string, path: string): string {
	return controller('@Controller("users")', [`@Get(${path})`], `@Param(${name}) value: string`);
}

describe("no-unknown-route-param", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noUnknownRouteParamRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noUnknownRouteParamRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noUnknownRouteParamRule.meta?.fixable).toBeUndefined();
			expect(noUnknownRouteParamRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when the name is in no path of the handler", () => {
		it("reports the name, with the route and its parameters", () => {
			expect.assertions(2);

			const code = reading('"userId"', '":id"');
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...unknownParam,
					column: 14,
					endColumn: 22,
					line: 8,
					message:
						"`userId` is not a parameter of `users/:id`, so this is always `undefined`. The route parameters are: `id`."
				}
			]);
			expect(result.output).toBe(code);
		});

		it("says so for a route without a parameter", () => {
			expect.assertions(1);

			expect(lint(reading('"id"', '"active"')).messages).toMatchObject([
				{
					...noRouteParam,
					message:
						"`id` is not a parameter of `users/active`, so this is always `undefined`. No route parameter is declared."
				}
			]);
		});

		it.each([
			["before a pipe", '"userId", ParseIntPipe'],
			["in a template literal", "`userId`"]
		])("reports a name %s", (_, name) => {
			expect.assertions(1);

			expect(lint(reading(name, '":id"')).messages).toMatchObject([unknownParam]);
		});

		it("reports each unknown name of a handler", () => {
			expect.assertions(1);

			const code = controller(
				'@Controller("users")',
				['@Get(":id")'],
				'@Param("orgId") orgId: string, @Param("id") id: string, @Param("slug") slug: string'
			);

			expect(lint(code).messages).toMatchObject([
				{ ...unknownParam, message: expect.stringContaining("`orgId` is not") as string },
				{ ...unknownParam, message: expect.stringContaining("`slug` is not") as string }
			]);
		});

		it("lists every route and every parameter of a handler with several paths", () => {
			expect.assertions(1);

			const code = controller(
				'@Controller(["orgs/:orgId", "teams/:teamId"])',
				['@Get(["a/:id", "b/:slug"])'],
				'@Param("userId") userId: string'
			);

			expect(lint(code).messages).toMatchObject([
				{
					...unknownParam,
					message:
						"`userId` is not a parameter of `orgs/:orgId/a/:id`, `orgs/:orgId/b/:slug`, `teams/:teamId/a/:id`, `teams/:teamId/b/:slug`, so this is always `undefined`. The route parameters are: `orgId`, `teamId`, `id`, `slug`."
				}
			]);
		});
	});

	describe("when the name is in a path of the handler", () => {
		it.each([
			["a parameter", '":id"'],
			["an optional parameter", '":id?"'],
			["a parameter with a pattern", String.raw`":id(\\d+)"`],
			["a parameter in braces", '"{:id}"'],
			["a named wildcard", '"*id"'],
			["a named wildcard in braces", '"files{/*id}"'],
			["a parameter of a template literal", "`:id`"],
			["one path of an array", '["a/:id", "b/:slug"]'],
			["a later segment", '"posts/:postId/comments/:id"']
		])("accepts the name of %s", (_, path) => {
			expect.assertions(1);

			expect(lint(reading('"id"', path)).messages).toStrictEqual([]);
		});

		it("accepts a name of another HTTP method decorator", () => {
			expect.assertions(1);

			const code = controller(
				'@Controller("users")',
				['@Get("active")', '@Post(":id")'],
				'@Param("id") id: string'
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the name is in a prefix of the controller", () => {
		it.each([
			["a string", '@Controller("orgs/:orgId/users")'],
			["one prefix of an array", '@Controller(["users", "orgs/:orgId/users"])'],
			["the path of an object", '@Controller({ path: "orgs/:orgId/users", version: "1" })'],
			["a path array of an object", '@Controller({ path: ["users", "orgs/:orgId/users"] })']
		])("accepts the name of %s", (_, controllerDecorator) => {
			expect.assertions(1);

			const code = controller(
				controllerDecorator,
				['@Get(":id")'],
				'@Param("orgId") orgId: string, @Param("id") id: string'
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("reports a name the object form does not declare", () => {
			expect.assertions(1);

			const code = controller(
				'@Controller({ path: "orgs/:orgId/users" })',
				['@Get(":id")'],
				'@Param("teamId") teamId: string'
			);

			expect(lint(code).messages).toMatchObject([
				{ ...unknownParam, message: expect.stringContaining("`orgs/:orgId/users/:id`") as string }
			]);
		});
	});

	describe("when a path cannot be known", () => {
		it.each([
			["an imported prefix", "@Controller(USERS_ROUTE)", '":id"'],
			["a prefix object with a spread", "@Controller({ ...options })", '":id"'],
			["an imported path", '@Controller("users")', "USERS_ROUTE"],
			["a template literal with an expression", '@Controller("users")', "`${USERS_ROUTE}/:id`"],
			["an enum member", '@Controller("users")', "Routes.User"],
			["an imported path in an array", '@Controller("users")', '[":id", USERS_ROUTE]'],
			["a wildcard without a name", '@Controller("users")', '"files/*"']
		])("reports nothing for %s", (_, controllerDecorator, path) => {
			expect.assertions(1);

			const code = controller(controllerDecorator, [`@Get(${path})`], '@Param("orgId") orgId: string');

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the name is written with a colon", () => {
		it("reports the colon, with the name to write", () => {
			expect.assertions(1);

			expect(lint(reading('":id"', '":id"')).messages).toMatchObject([
				{
					...colonInName,
					column: 14,
					endColumn: 19,
					line: 8,
					message: "`@Param()` takes the parameter name without the colon: `id`."
				}
			]);
		});

		it("reports it under an unresolved path too", () => {
			expect.assertions(1);

			expect(lint(reading('":id"', "USERS_ROUTE")).messages).toMatchObject([colonInName]);
		});
	});

	describe("when the name is ignored", () => {
		it("accepts a name listed in ignoredParams", () => {
			expect.assertions(1);

			expect(lint(reading('"orgId"', '":id"'), ["orgId"]).messages).toStrictEqual([]);
		});

		it("still reports a name that is not listed", () => {
			expect.assertions(1);

			expect(lint(reading('"userId"', '":id"'), ["orgId"]).messages).toMatchObject([unknownParam]);
		});
	});

	describe("when @Param reads no single name", () => {
		it.each([
			["no argument", "@Param() params: object"],
			["a pipe alone", "@Param(ParseIntPipe) params: object"],
			["an undeclared name", "@Param(NAME) value: string"],
			["a bare undeclared decorator", "@decorator value: string"]
		])("reports nothing for %s", (_, parameters) => {
			expect.assertions(1);

			expect(lint(controller('@Controller("users")', ['@Get(":id")'], parameters)).messages).toStrictEqual([]);
		});
	});

	describe("when the method is not an HTTP handler of a controller", () => {
		it.each([
			["a microservice handler", '@Controller("users")', ['@MessagePattern("users.find")']],
			["a method without a decorator", '@Controller("users")', []],
			["a class without @Controller", "@Injectable()", ['@Get(":id")']]
		])("reports nothing for %s", (_, controllerDecorator, decorators) => {
			expect.assertions(1);

			const code = controller(controllerDecorator, decorators, '@Param("userId") userId: string');

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a name no path declares", reading('"userId"', '":id"')],
			["a name written with a colon", reading('":id"', '":id"')]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-unknown-route-param", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["a name of the handler path", reading('"id"', '":id"')],
			[
				"a name of the controller prefix",
				controller('@Controller("orgs/:orgId/users")', ['@Get(":id")'], '@Param("orgId") orgId: string')
			],
			[
				"an unresolved prefix",
				controller("@Controller(USERS_ROUTE)", ['@Get(":id")'], '@Param("orgId") orgId: string')
			]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-unknown-route-param", code)).toStrictEqual({ output: code, status: 0 });
		});

		it("accepts a name listed in ignoredParams", () => {
			expect.assertions(1);

			const code = reading('"orgId"', '":id"');
			const result = lintWithOxlint("no-unknown-route-param", code, [{ ignoredParams: ["orgId"] }]);

			expect(result).toStrictEqual({ output: code, status: 0 });
		});
	});
});
