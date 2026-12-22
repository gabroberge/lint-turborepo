import { applySuggestion, lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noRedundantInjectRule } from "./no-redundant-inject";
import { lint } from "./testing/lint";

const redundantInject = { messageId: "redundantInject", ruleId: "nestjs/no-redundant-inject" };

const COMMON_IMPORT = 'import { Inject, Injectable } from "@nestjs/common";';
const USERS_IMPORT = 'import { UsersService } from "./users.service";';
const REDUNDANT_PARAMETER = "@Inject(UsersService) private readonly users: UsersService";

/** An injectable `UsersFacade` with the members `body`, after the declarations `declarations`. */
function facade(declarations: string[], ...body: string[]): string {
	return lines(...declarations, "", "@Injectable()", "export class UsersFacade {", ...body, "}");
}

/** `code` once the suggestion of its first report is applied. */
function suggested(code: string): string {
	const [message] = lint(code).messages;
	if (message === undefined) {
		throw new Error("nothing is reported");
	}

	return applySuggestion(code, message);
}

function withParameter(parameter: string, ...declarations: string[]): string {
	return facade([COMMON_IMPORT, ...declarations], `\tconstructor(${parameter}) {}`);
}

describe("no-redundant-inject", () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(noRedundantInjectRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(noRedundantInjectRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers suggestions and no autofix", () => {
			expect.assertions(2);

			expect(noRedundantInjectRule.meta?.hasSuggestions).toBe(true);
			expect(noRedundantInjectRule.meta?.fixable).toBeUndefined();
		});
	});

	describe("when @Inject() names the type of a constructor parameter", () => {
		it("reports the decorator, without fixing it", () => {
			expect.assertions(2);

			const code = withParameter(REDUNDANT_PARAMETER, USERS_IMPORT);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...redundantInject,
					column: 14,
					endColumn: 35,
					line: 6,
					message:
						"`@Inject(UsersService)` repeats the parameter's type, which Nest already uses as the token when decorator metadata is emitted."
				}
			]);
			expect(result.output).toBe(code);
		});

		it("offers to remove the decorator", () => {
			expect.assertions(1);

			const [message] = lint(withParameter(REDUNDANT_PARAMETER, USERS_IMPORT)).messages;

			expect(message?.suggestions).toMatchObject([
				{ desc: "Remove `@Inject(UsersService)` (requires `emitDecoratorMetadata`)." }
			]);
		});

		it.each([
			["a plain parameter", "@Inject(UsersService) users: UsersService", USERS_IMPORT],
			[
				"a type with type arguments",
				"@Inject(Repository) users: Repository<User>",
				'import { Repository } from "typeorm";'
			],
			["a class declared in the file", "@Inject(UsersService) users: UsersService", "class UsersService {}"]
		])("reports %s", (_, parameter, declaration) => {
			expect.assertions(1);

			expect(lint(withParameter(parameter, declaration)).messages).toMatchObject([redundantInject]);
		});

		it("reports each parameter", () => {
			expect.assertions(1);

			const code = withParameter(
				"@Inject(UsersService) users: UsersService, @Inject(CLOCK) clock: Clock, @Inject(TeamsService) teams: TeamsService",
				'import { TeamsService, UsersService } from "./services";'
			);

			expect(lint(code).messages).toMatchObject([
				{ ...redundantInject, message: expect.stringContaining("`@Inject(UsersService)`") as string },
				{ ...redundantInject, message: expect.stringContaining("`@Inject(TeamsService)`") as string }
			]);
		});

		it("reports a class with another decorator", () => {
			expect.assertions(1);

			const code = lines(
				'import { Inject } from "@nestjs/common";',
				USERS_IMPORT,
				"",
				"@Custom()",
				"export class UsersFacade {",
				`\tconstructor(${REDUNDANT_PARAMETER}) {}`,
				"}"
			);

			expect(lint(code).messages).toMatchObject([redundantInject]);
		});
	});

	describe("when the suggestion is applied", () => {
		it("removes the decorator and the Inject import it was the last use of", () => {
			expect.assertions(1);

			const code = withParameter(REDUNDANT_PARAMETER, USERS_IMPORT);

			expect(suggested(code)).toBe(
				facade(
					['import { Injectable } from "@nestjs/common";', USERS_IMPORT],
					"\tconstructor(private readonly users: UsersService) {}"
				)
			);
		});

		it("keeps an Inject import that is still used", () => {
			expect.assertions(1);

			const code = withParameter(`${REDUNDANT_PARAMETER}, @Inject(CLOCK) clock: Clock`, USERS_IMPORT);

			expect(suggested(code)).toBe(
				withParameter("private readonly users: UsersService, @Inject(CLOCK) clock: Clock", USERS_IMPORT)
			);
		});
	});

	describe("when the file does not declare the type", () => {
		it("reports the decorator without a suggestion", () => {
			expect.assertions(2);

			const code = withParameter(REDUNDANT_PARAMETER);

			expect(lint(code).messages).toMatchObject([redundantInject]);
			expect(() => suggested(code)).toThrow("the message offers no suggestion");
		});
	});

	describe("when @Inject() carries information", () => {
		it.each([
			["another token", "@Inject(USERS_PORT) private readonly port: UsersService"],
			["a forward reference", "@Inject(forwardRef(() => UsersService)) private readonly users: UsersService"],
			["no token", "@Inject() private readonly users: UsersService"]
		])("accepts %s", (_, parameter) => {
			expect.assertions(1);

			expect(lint(withParameter(parameter, USERS_IMPORT)).messages).toStrictEqual([]);
		});

		it.each([
			["a type-only declaration", ['import type { UsersService } from "./users.service";']],
			["an inline type specifier", ['import { type UsersService } from "./users.service";']],
			["an interface beside a constant", ["interface UsersService {}", "const UsersService = Symbol();"]]
		])("accepts a type declared by %s", (_, declarations) => {
			expect.assertions(1);

			expect(lint(withParameter(REDUNDANT_PARAMETER, ...declarations)).messages).toStrictEqual([]);
		});

		it("accepts a property", () => {
			expect.assertions(1);

			const code = facade(
				[COMMON_IMPORT, USERS_IMPORT],
				"\t@Inject(UsersService)",
				"\tprivate readonly users!: UsersService;"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the decorator is not the Inject of @nestjs/common", () => {
		it("accepts a local decorator of the same name", () => {
			expect.assertions(1);

			const code = facade(
				[
					'import { Injectable } from "@nestjs/common";',
					USERS_IMPORT,
					"const Inject = (token: unknown) => () => token;"
				],
				`\tconstructor(${REDUNDANT_PARAMETER}) {}`
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the class has no decorator", () => {
		it("accepts the parameter", () => {
			expect.assertions(1);

			const code = lines(
				'import { Inject } from "@nestjs/common";',
				USERS_IMPORT,
				"",
				"export class UsersFacade {",
				`\tconstructor(${REDUNDANT_PARAMETER}) {}`,
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it("reports a redundant @Inject() and fixes nothing", () => {
			expect.assertions(2);

			const code = withParameter(REDUNDANT_PARAMETER, USERS_IMPORT);
			const result = lintWithOxlint("no-redundant-inject", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["another token", withParameter("@Inject(USERS_PORT) private readonly port: UsersService", USERS_IMPORT)],
			[
				"an interface beside a constant",
				withParameter(REDUNDANT_PARAMETER, "interface UsersService {}", "const UsersService = Symbol();")
			],
			[
				"a type-only import",
				withParameter(REDUNDANT_PARAMETER, 'import type { UsersService } from "./users.service";')
			]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-redundant-inject", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
