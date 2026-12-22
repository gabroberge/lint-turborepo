import { applySuggestion, lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noTypeOnlyInjectionRule } from "./no-type-only-injection";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-type-only-injection";

const typeOnlyParameter = { messageId: "typeOnlyParameter", ruleId: RULE_ID };
const typeOnlyInject = { messageId: "typeOnlyInject", ruleId: RULE_ID };

const COMMON_IMPORT = 'import { Inject, Injectable, Optional } from "@nestjs/common";';
const TYPE_IMPORT = 'import type { UsersService } from "./users.service";';

/** An injectable `UsersFacade` with the members `body`, after the imports `imports`. */
function facade(imports: string[], ...body: string[]): string {
	return lines(COMMON_IMPORT, ...imports, "", "@Injectable()", "export class UsersFacade {", ...body, "}");
}

/** `code` once the suggestion of its first report is applied. */
function suggested(code: string): string {
	const [message] = lint(code).messages;
	if (message === undefined) {
		throw new Error("nothing is reported");
	}

	return applySuggestion(code, message);
}

function withParameter(parameter: string, ...imports: string[]): string {
	return facade(imports, `\tconstructor(${parameter}) {}`);
}

describe("no-type-only-injection", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noTypeOnlyInjectionRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noTypeOnlyInjectionRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers suggestions and no autofix", () => {
			expect.assertions(2);

			expect(noTypeOnlyInjectionRule.meta?.hasSuggestions).toBe(true);
			expect(noTypeOnlyInjectionRule.meta?.fixable).toBeUndefined();
		});
	});

	describe("when a constructor parameter is typed by a type-only import", () => {
		it.each([
			["a type-only declaration", TYPE_IMPORT],
			["an inline type specifier", 'import { type UsersService } from "./users.service";']
		])("reports the parameter under %s, without fixing it", (_, declaration) => {
			expect.assertions(2);

			const code = withParameter("private readonly users: UsersService", declaration);
			const result = lint(code);

			expect(result.messages).toMatchObject([typeOnlyParameter]);
			expect(result.output).toBe(code);
		});

		it("reports the type name", () => {
			expect.assertions(1);

			const result = lint(withParameter("private readonly users: UsersService", TYPE_IMPORT));

			expect(result.messages).toMatchObject([
				{
					column: 38,
					endColumn: 50,
					line: 6,
					message:
						"`UsersService` is imported as a type, so Nest has no injection token for this parameter. Import it as a value, or name the token with `@Inject()`."
				}
			]);
		});

		it.each([
			["a plain parameter", "users: UsersService"],
			["a parameter with @Optional()", "@Optional() users: UsersService"],
			["a parameter with a default value", "users: UsersService = fallback"]
		])("reports %s", (_, parameter) => {
			expect.assertions(1);

			expect(lint(withParameter(parameter, TYPE_IMPORT)).messages).toMatchObject([typeOnlyParameter]);
		});

		it("reports each parameter", () => {
			expect.assertions(1);

			const code = withParameter(
				"users: UsersService, clock: Clock, teams: TeamsService",
				'import type { TeamsService, UsersService } from "./services";',
				'import { Clock } from "./clock";'
			);

			expect(lint(code).messages).toMatchObject([
				{ ...typeOnlyParameter, message: expect.stringContaining("`UsersService`") as string },
				{ ...typeOnlyParameter, message: expect.stringContaining("`TeamsService`") as string }
			]);
		});

		it("names a generic type without its type arguments", () => {
			expect.assertions(1);

			const code = withParameter("users: Repository<User>", 'import type { Repository } from "typeorm";');

			expect(lint(code).messages).toMatchObject([
				{
					...typeOnlyParameter,
					column: 21,
					endColumn: 31,
					message: expect.stringContaining("`Repository`") as string
				}
			]);
		});

		it("names a member of a type-only namespace by its qualified name", () => {
			expect.assertions(1);

			const code = withParameter("users: services.UsersService", 'import type * as services from "./services";');

			expect(lint(code).messages).toMatchObject([
				{ ...typeOnlyParameter, message: expect.stringContaining("`services.UsersService`") as string }
			]);
		});
	});

	describe("when @Inject() has no token", () => {
		it("reports a parameter typed by a type-only import", () => {
			expect.assertions(1);

			const result = lint(withParameter("@Inject() private readonly users: UsersService", TYPE_IMPORT));

			expect(result.messages).toMatchObject([
				{
					...typeOnlyInject,
					message:
						"`@Inject()` without a token reads the parameter's type, and `UsersService` is imported as a type. Import it as a value, or pass the token to `@Inject()`."
				}
			]);
		});

		it("reports a property typed by a type-only import", () => {
			expect.assertions(1);

			const result = lint(facade([TYPE_IMPORT], "\t@Inject()", "\tprivate readonly users!: UsersService;"));

			expect(result.messages).toMatchObject([
				{
					...typeOnlyInject,
					message:
						"`@Inject()` without a token reads the property's type, and `UsersService` is imported as a type. Import it as a value, or pass the token to `@Inject()`."
				}
			]);
		});
	});

	describe("when the suggestion is applied", () => {
		it.each([
			["a sole type-only specifier", TYPE_IMPORT, 'import { UsersService } from "./users.service";'],
			[
				"an inline type specifier",
				'import { type UsersService, USERS } from "./users.service";',
				'import { UsersService, USERS } from "./users.service";'
			],
			[
				"a type-only declaration with other specifiers",
				'import type { User, UsersService } from "./users.service";',
				'import { type User, UsersService } from "./users.service";'
			]
		])("imports the name as a value from %s", (_, declaration, expected) => {
			expect.assertions(1);

			const code = withParameter("private readonly users: UsersService", declaration);

			expect(suggested(code)).toBe(withParameter("private readonly users: UsersService", expected));
		});

		it("imports a type-only namespace as a value", () => {
			expect.assertions(1);

			const code = withParameter("users: services.UsersService", 'import type * as services from "./services";');

			expect(suggested(code)).toBe(
				withParameter("users: services.UsersService", 'import * as services from "./services";')
			);
		});
	});

	describe("when a type-only import is reported", () => {
		it("describes the suggestion with the local name", () => {
			expect.assertions(1);

			const code = withParameter("users: Users", 'import type { UsersService as Users } from "./users.service";');

			expect(lint(code).messages).toMatchObject([
				{ suggestions: [{ desc: "Import `Users` as a value.", messageId: "importAsValue" }] }
			]);
		});
	});

	describe("when a decorator names the token", () => {
		it.each([
			["@Inject with a token", "@Inject(USERS_PORT) private readonly users: UsersService"],
			["@Inject with undefined", "@Inject(undefined) users: UsersService"],
			["@Inject with a token and @Optional()", "@Optional() @Inject(USERS_PORT) users: UsersService"],
			["an unknown decorator", "@InjectRepository(User) users: UsersService"],
			["an unknown decorator beside @Inject()", "@Inject() @Custom() users: UsersService"]
		])("does not report a parameter with %s", (_, parameter) => {
			expect.assertions(1);

			expect(lint(withParameter(parameter, TYPE_IMPORT)).messages).toStrictEqual([]);
		});

		it("does not report a property with @Inject and a token", () => {
			expect.assertions(1);

			const code = facade([TYPE_IMPORT], "\t@Inject(USERS_PORT)", "\tprivate readonly users!: UsersService;");

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the type is not a type-only import", () => {
		it.each([
			["a value import", 'import { UsersService } from "./users.service";', "UsersService"],
			["a value namespace", 'import * as services from "./services";', "services.UsersService"],
			["a type declared in the file", "interface UsersService {}", "UsersService"],
			["a union with a type-only import", TYPE_IMPORT, "UsersService | undefined"],
			["an array of a type-only import", TYPE_IMPORT, "UsersService[]"]
		])("does not report a parameter typed by %s", (_, declaration, type) => {
			expect.assertions(1);

			expect(lint(withParameter(`users: ${type}`, declaration)).messages).toStrictEqual([]);
		});
	});

	describe("when the type-only import is not injected", () => {
		it.each([
			["a property without a decorator", "\tprivate readonly users!: UsersService;"],
			["a property with @Optional() alone", "\t@Optional()\n\tprivate readonly users!: UsersService;"],
			["a method parameter", "\tfind(users: UsersService): void {}"],
			["a return type", "\tfind(): UsersService | null { return null; }"],
			["a type argument of a method", "\tfind(): Promise<UsersService> { return load(); }"]
		])("does not report %s", (_, member) => {
			expect.assertions(1);

			expect(lint(facade([TYPE_IMPORT], member)).messages).toStrictEqual([]);
		});
	});

	describe("when the class is not managed by NestJS", () => {
		it.each([
			[
				"an undecorated class",
				lines(TYPE_IMPORT, "", "export class UsersFacade {", "\tconstructor(users: UsersService) {}", "}")
			],
			[
				"a class with an Injectable of another package",
				lines(
					'import { Injectable } from "@angular/core";',
					TYPE_IMPORT,
					"",
					"@Injectable()",
					"export class UsersFacade {",
					"\tconstructor(users: UsersService) {}",
					"}"
				)
			],
			[
				"a class nested in a managed one",
				facade(
					[TYPE_IMPORT],
					"\tbuild(): unknown {",
					"\t\treturn class { constructor(users: UsersService) {} };",
					"\t}"
				)
			]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a constructor parameter", withParameter("private readonly users: UsersService", TYPE_IMPORT)],
			["a parameter with a bare @Inject()", withParameter("@Inject() users: UsersService", TYPE_IMPORT)],
			[
				"a property with a bare @Inject()",
				facade(
					['import { type UsersService } from "./users.service";'],
					"\t@Inject()",
					"\tusers!: UsersService;"
				)
			]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-type-only-injection", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["@Inject with a token", withParameter("@Inject(USERS_PORT) users: UsersService", TYPE_IMPORT)],
			["a value import", withParameter("users: UsersService", 'import { UsersService } from "./users.service";')],
			[
				"a type-only import that is not injected",
				facade([TYPE_IMPORT], "\tfind(): UsersService | null { return null; }")
			]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-type-only-injection", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
