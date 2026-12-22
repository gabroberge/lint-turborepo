import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { requireRouteGuardRule } from "./require-route-guard";
import { lint } from "./testing/lint";

interface Route {
	classDecorators?: string[];
	decorators?: string[];
	heritage?: string;
}

const RULE_ID = "nestjs/require-route-guard";

const noGuard = { messageId: "noGuard", ruleId: RULE_ID };

const IMPORTS = [
	'import { Controller, Delete, Get, UseGuards, UseInterceptors } from "@nestjs/common";',
	'import { MessagePattern } from "@nestjs/microservices";'
];

const CONFIGURED = { guardDecorators: ["Auth"], publicDecorators: ["Public"] };

/** A `users` controller whose handler `remove` and whose class have the decorators given. */
function controller({ classDecorators = [], decorators = [], heritage = "" }: Route): string {
	return lines(
		...IMPORTS,
		"",
		'@Controller("users")',
		...classDecorators,
		`export class UsersController ${heritage}{`,
		'\t@Delete(":id")',
		...decorators.map((decorator) => `\t${decorator}`),
		"\tremove() {}",
		"}"
	);
}

describe("require-route-guard", () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(requireRouteGuardRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(requireRouteGuardRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(requireRouteGuardRule.meta?.fixable).toBeUndefined();
			expect(requireRouteGuardRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when neither the handler nor its controller declares a guard", () => {
		it("reports the name of the handler", () => {
			expect.assertions(2);

			const code = controller({});
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...noGuard,
					column: 2,
					endColumn: 8,
					line: 7,
					message:
						"`remove` has no guard, on the handler or on its controller. Add `@UseGuards()`, or mark the route as public with a decorator listed in `publicDecorators`."
				}
			]);
			expect(result.output).toBe(code);
		});

		it.each([
			["@UseGuards() without a guard on the handler", { decorators: ["@UseGuards()"] }],
			["@UseGuards() without a guard on the class", { classDecorators: ["@UseGuards()"] }],
			["another NestJS decorator", { decorators: ["@UseInterceptors(LoggingInterceptor)"] }],
			["a decorator the options do not list", { decorators: ['@Auth("admin")'] }]
		])("reports a handler with %s", (_, route) => {
			expect.assertions(1);

			expect(lint(controller(route)).messages).toMatchObject([noGuard]);
		});

		it("reports the unguarded handlers beside a guarded one", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				'@Controller("users")',
				"export class UsersController {",
				"\t@Get()",
				"\t@UseGuards(AuthGuard)",
				"\tfindAll() {}",
				"",
				'\t@Get(":id")',
				"\tfindOne() {}",
				"",
				'\t@Delete(":id")',
				"\tremove() {}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([
				{ ...noGuard, line: 11, message: expect.stringContaining("`findOne` has no guard") as string },
				{ ...noGuard, line: 14, message: expect.stringContaining("`remove` has no guard") as string }
			]);
		});
	});

	describe("when @UseGuards() declares a guard", () => {
		it.each([
			["on the handler", { decorators: ["@UseGuards(AuthGuard)"] }],
			["on the class", { classDecorators: ["@UseGuards(AuthGuard)"] }],
			["given as an instance", { decorators: ["@UseGuards(new RolesGuard())"] }]
		])("accepts a guard %s", (_, route) => {
			expect.assertions(1);

			expect(lint(controller(route)).messages).toStrictEqual([]);
		});

		it("accepts a guard above the HTTP method decorator", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				"@Controller()",
				"export class UsersController {",
				"\t@UseGuards(AuthGuard)",
				"\t@Get()",
				"\tfindAll() {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a configured decorator is on the handler or on the class", () => {
		it.each([
			["a guard decorator on the handler", { decorators: ['@Auth("admin")'] }],
			["a guard decorator on the class", { classDecorators: ['@Auth("admin")'] }],
			["a public decorator on the handler", { decorators: ["@Public()"] }],
			["a public decorator on the class", { classDecorators: ["@Public()"] }],
			["a decorator written without a call", { decorators: ["@Public"] }]
		])("accepts %s", (_, route) => {
			expect.assertions(1);

			expect(lint(controller(route), CONFIGURED).messages).toStrictEqual([]);
		});

		it("still reports a handler without any of them", () => {
			expect.assertions(1);

			expect(lint(controller({ decorators: ['@Roles("admin")'] }), CONFIGURED).messages).toMatchObject([noGuard]);
		});
	});

	describe("when the controller extends a class", () => {
		it("reports nothing, since the guards of the base class are inherited", () => {
			expect.assertions(1);

			expect(lint(controller({ heritage: "extends CrudController " })).messages).toStrictEqual([]);
		});
	});

	describe("when the method is not an HTTP handler of a controller", () => {
		it.each([
			["a microservice handler", '@Controller("users")', '@MessagePattern("users.remove")'],
			["a method without a decorator", '@Controller("users")', ""],
			["a class without @Controller", "@Injectable()", '@Delete(":id")']
		])("reports nothing for %s", (_, classDecorator, decorator) => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				classDecorator,
				"export class UsersController {",
				`\t${decorator}`,
				"\tremove() {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a handler without a guard", controller({})],
			["a handler with @UseGuards() without a guard", controller({ decorators: ["@UseGuards()"] })]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("require-route-guard", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["a guard on the handler", controller({ decorators: ["@UseGuards(AuthGuard)"] })],
			["a guard on the class", controller({ classDecorators: ["@UseGuards(AuthGuard)"] })],
			["a controller that extends a class", controller({ heritage: "extends CrudController " })]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("require-route-guard", code)).toStrictEqual({ output: code, status: 0 });
		});

		it("accepts the decorators listed in the options", () => {
			expect.assertions(1);

			const code = controller({ classDecorators: ['@Auth("admin")'], decorators: ["@Public()"] });
			const result = lintWithOxlint("require-route-guard", code, [CONFIGURED]);

			expect(result).toStrictEqual({ output: code, status: 0 });
		});
	});
});
