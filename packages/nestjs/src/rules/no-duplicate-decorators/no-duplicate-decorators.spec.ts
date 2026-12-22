import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noDuplicateDecoratorsRule } from "./no-duplicate-decorators";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-duplicate-decorators";

const repeated = { messageId: "repeated", ruleId: RULE_ID };
const repeatedConfigured = { messageId: "repeatedConfigured", ruleId: RULE_ID };
const repeatedRoute = { messageId: "repeatedRoute", ruleId: RULE_ID };
const conflictingHttpMethods = { messageId: "conflictingHttpMethods", ruleId: RULE_ID };

const IMPORTS = [
	'import { Catch, Controller, Get, Global, Header, HttpCode, Injectable, Module, Param, Post } from "@nestjs/common";',
	'import { Redirect, Render, SetMetadata, Sse, UseFilters, UseGuards, UseInterceptors, UsePipes, Version } from "@nestjs/common";',
	'import { Roles } from "./roles";'
];

/** A file with the class `UsersController` under `decorators`. */
function decoratedClass(...decorators: string[]): string {
	return lines(...IMPORTS, "", ...decorators, "export class UsersController {}");
}

/** A file with a controller whose method `find` is under `decorators`. */
function decoratedMethod(...decorators: string[]): string {
	return lines(
		...IMPORTS,
		"",
		"@Controller()",
		"export class UsersController {",
		...decorators.map((decorator) => `\t${decorator}`),
		"\tfind() {}",
		"}"
	);
}

describe("no-duplicate-decorators", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noDuplicateDecoratorsRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noDuplicateDecoratorsRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noDuplicateDecoratorsRule.meta?.fixable).toBeUndefined();
			expect(noDuplicateDecoratorsRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when a default decorator is applied twice on a method", () => {
		it("reports the second one, without fixing it", () => {
			expect.assertions(2);

			const code = decoratedMethod("@HttpCode(200)", "@HttpCode(204)");
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...repeated,
					column: 2,
					endColumn: 16,
					line: 8,
					message: "`@HttpCode()` is applied more than once on `find` and only the first one counts."
				}
			]);
			expect(result.output).toBe(code);
		});

		it.each([
			["Redirect", '@Redirect("/a")', '@Redirect("/b")'],
			["Render", '@Render("a")', '@Render("b")'],
			["Version", '@Version("1")', '@Version("2")'],
			["Sse", '@Sse("a")', '@Sse("b")']
		])("reports %s", (_, first, second) => {
			expect.assertions(1);

			expect(lint(decoratedMethod(first, second)).messages).toMatchObject([{ ...repeated, line: 8 }]);
		});

		it("reports each later application", () => {
			expect.assertions(1);

			const code = decoratedMethod("@HttpCode(200)", "@HttpCode(202)", "@HttpCode(204)");

			expect(lint(code).messages).toMatchObject([
				{ ...repeated, line: 8 },
				{ ...repeated, line: 9 }
			]);
		});

		it("reports it across other decorators", () => {
			expect.assertions(1);

			const code = decoratedMethod("@HttpCode(200)", "@UseGuards(AuthGuard)", "@Get()", "@HttpCode(204)");

			expect(lint(code).messages).toMatchObject([{ ...repeated, line: 10 }]);
		});
	});

	describe("when a default decorator is applied twice on a class", () => {
		it.each([
			["Controller", '@Controller("a")', '@Controller("b")'],
			["Injectable", "@Injectable({ scope: Scope.REQUEST })", "@Injectable()"],
			["Module", "@Module({ imports: [] })", "@Module({ providers: [] })"],
			["Catch", "@Catch(HttpException)", "@Catch()"],
			["Global", "@Global()", "@Global()"]
		])("reports %s, naming the class", (name, first, second) => {
			expect.assertions(1);

			expect(lint(decoratedClass(first, second)).messages).toMatchObject([
				{
					...repeated,
					line: 6,
					message: `\`@${name}()\` is applied more than once on \`UsersController\` and only the first one counts.`
				}
			]);
		});
	});

	describe("when a method has several HTTP method decorators", () => {
		it("points to a path array for the same decorator", () => {
			expect.assertions(1);

			const code = decoratedMethod('@Get("active")', '@Get("enabled")');

			expect(lint(code).messages).toMatchObject([
				{
					...repeatedRoute,
					line: 8,
					message:
						"`@Get()` is applied more than once on `find` and only the first one counts. To answer several paths, pass them to one decorator as an array."
				}
			]);
		});

		it("names both decorators when they differ", () => {
			expect.assertions(1);

			const code = decoratedMethod('@Get("both")', '@Post("both")');

			expect(lint(code).messages).toMatchObject([
				{
					...conflictingHttpMethods,
					line: 8,
					message:
						"`@Get()` and `@Post()` are both applied on `find` and only the first one counts. Declare one handler per HTTP method."
				}
			]);
		});
	});

	describe("when decorators do not overwrite each other", () => {
		it.each([
			["UseGuards", "@UseGuards(AuthGuard)", "@UseGuards(RolesGuard)"],
			["UseInterceptors", "@UseInterceptors(LoggingInterceptor)", "@UseInterceptors(CacheInterceptor)"],
			["UsePipes", "@UsePipes(ValidationPipe)", "@UsePipes(TrimPipe)"],
			["UseFilters", "@UseFilters(HttpFilter)", "@UseFilters(RpcFilter)"],
			["Header", '@Header("Cache-Control", "no-store")', '@Header("Vary", "Accept")'],
			["SetMetadata", '@SetMetadata("roles", [])', '@SetMetadata("public", true)']
		])("does not report %s twice, which accumulates", (_, first, second) => {
			expect.assertions(1);

			expect(lint(decoratedMethod(first, second)).messages).toStrictEqual([]);
		});

		it("does not report `@Injectable()` with `@Controller()`", () => {
			expect.assertions(1);

			expect(lint(decoratedClass("@Injectable()", "@Controller()")).messages).toStrictEqual([]);
		});

		it("does not report a decorator applied once on each of two methods", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				"@Controller()",
				"export class UsersController {",
				"\t@HttpCode(200)",
				"\tfind() {}",
				"",
				"\t@HttpCode(204)",
				"\tremove() {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report a decorator of a class and the same one of a class nested in it", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				"@Injectable()",
				"export class UsersFactory {",
				"\tcreate() {",
				"\t\t@Injectable()",
				"\t\tclass Users {}",
				"",
				"\t\treturn Users;",
				"\t}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a decorator is not bound to @nestjs/common", () => {
		it.each([
			["a local decorator", "const HttpCode = (status: number) => () => undefined;"],
			["an import from another package", 'import { HttpCode } from "./decorators";']
		])("does not report %s named like a default one", (_, declaration) => {
			expect.assertions(1);

			const code = lines(
				declaration,
				"",
				"export class UsersController {",
				"\t@HttpCode(200)",
				"\t@HttpCode(204)",
				"\tfind() {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report a name that is not listed in additionalDecorators", () => {
			expect.assertions(1);

			expect(lint(decoratedMethod('@Roles("admin")', '@Roles("owner")')).messages).toStrictEqual([]);
		});
	});

	describe("when a name is listed in additionalDecorators", () => {
		it("reports its second application, without saying which one counts", () => {
			expect.assertions(1);

			const code = decoratedMethod('@Roles("admin")', '@Roles("owner")');

			expect(lint(code, ["Roles"]).messages).toMatchObject([
				{
					...repeatedConfigured,
					line: 8,
					message: "`@Roles()` is applied more than once on `find`, and one application replaces the other."
				}
			]);
		});

		it("reports it on a parameter", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				"export class UsersController {",
				'\tfind(@Roles("admin") @Roles("owner") @Param("id") id: string) {}',
				"}"
			);

			expect(lint(code, ["Roles"]).messages).toMatchObject([
				{
					...repeatedConfigured,
					column: 23,
					line: 6,
					message:
						"`@Roles()` is applied more than once on the parameter `id`, and one application replaces the other."
				}
			]);
		});

		it("still reports the default decorators", () => {
			expect.assertions(1);

			const code = decoratedMethod("@HttpCode(200)", "@HttpCode(204)");

			expect(lint(code, ["Roles"]).messages).toMatchObject([repeated]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a default decorator twice", decoratedMethod("@HttpCode(200)", "@HttpCode(204)")],
			["the same HTTP method decorator twice", decoratedMethod('@Get("active")', '@Get("enabled")')],
			["two HTTP method decorators", decoratedMethod('@Get("both")', '@Post("both")')],
			["a class decorator twice", decoratedClass('@Controller("a")', '@Controller("b")')]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-duplicate-decorators", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["accumulating decorators", decoratedMethod("@UseGuards(AuthGuard)", "@UseGuards(RolesGuard)")],
			["`@Injectable()` with `@Controller()`", decoratedClass("@Injectable()", "@Controller()")],
			["a name that is not listed", decoratedMethod('@Roles("admin")', '@Roles("owner")')]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-duplicate-decorators", code)).toStrictEqual({ output: code, status: 0 });
		});

		it("reports a name listed in additionalDecorators", () => {
			expect.assertions(2);

			const code = decoratedMethod('@Roles("admin")', '@Roles("owner")');
			const result = lintWithOxlint("no-duplicate-decorators", code, [{ additionalDecorators: ["Roles"] }]);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});
	});
});
