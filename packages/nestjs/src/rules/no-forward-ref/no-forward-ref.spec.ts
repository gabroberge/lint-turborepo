import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noForwardRefRule } from "./no-forward-ref";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-forward-ref";

const COMMON_IMPORT = 'import { forwardRef, Inject, Injectable, Module } from "@nestjs/common";';

const CIRCULAR_DEPENDENCY =
	"Avoid `forwardRef()`: it is meant for circular dependencies, which are better removed, for example by moving the shared logic to a third provider.";

const CIRCULAR_IMPORT =
	"Avoid `forwardRef()`: it is meant for circular imports between modules, which are better removed.";

const INJECT_ORDERS = `${CIRCULAR_DEPENDENCY} If \`OrdersService\` is not part of a cycle, inject it directly.`;

const IMPORT_ORDERS = `${CIRCULAR_IMPORT} If \`OrdersModule\` is not part of a cycle, import it directly.`;

const ORDERS_PARAMETER =
	"\tconstructor(@Inject(forwardRef(() => OrdersService)) private readonly orders: OrdersService) {}";

/** A file with the module `UsersModule` whose metadata is `metadata`, after `declarations`. */
function moduleFile(metadata: string, declarations: string[] = [COMMON_IMPORT]): string {
	return lines(...declarations, "", `@Module(${metadata})`, "export class UsersModule {}");
}

/** A file with the injectable `UsersService` whose body is `members`, after `declarations`. */
function serviceFile(members: string[], declarations: string[] = [COMMON_IMPORT]): string {
	return lines(...declarations, "", "@Injectable()", "export class UsersService {", ...members, "}");
}

describe("no-forward-ref", () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(noForwardRefRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(noForwardRefRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noForwardRefRule.meta?.fixable).toBeUndefined();
			expect(noForwardRefRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when forwardRef() names an injected dependency", () => {
		it("reports the call in a constructor parameter, without fixing it", () => {
			expect.assertions(2);

			const code = serviceFile([ORDERS_PARAMETER]);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					column: 22,
					endColumn: 53,
					line: 5,
					message: INJECT_ORDERS,
					messageId: "injectDirectly",
					ruleId: RULE_ID
				}
			]);
			expect(result.output).toBe(code);
		});

		it("reports the call on a property", () => {
			expect.assertions(1);

			const code = serviceFile([
				"\t@Inject(forwardRef(() => OrdersService))",
				"\tprivate readonly orders!: OrdersService;"
			]);

			expect(lint(code).messages).toMatchObject([{ line: 5, message: INJECT_ORDERS, ruleId: RULE_ID }]);
		});

		it("reports the call in the inject of a factory", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ providers: [{ provide: USERS, useFactory: createUsers, inject: [forwardRef(() => OrdersService)] }] }"
			);

			expect(lint(code).messages).toMatchObject([{ message: INJECT_ORDERS, ruleId: RULE_ID }]);
		});

		it("reports each call", () => {
			expect.assertions(1);

			const code = serviceFile([
				"\tconstructor(",
				"\t\t@Inject(forwardRef(() => OrdersService)) private readonly orders: OrdersService,",
				"\t\t@Inject(forwardRef(() => TeamsService)) private readonly teams: TeamsService",
				"\t) {}"
			]);

			expect(lint(code).messages).toMatchObject([
				{ line: 6, message: INJECT_ORDERS },
				{ line: 7, message: expect.stringContaining("If `TeamsService` is not part of a cycle") as string }
			]);
		});
	});

	describe("when forwardRef() names an imported module", () => {
		it("reports the call with the message for modules", () => {
			expect.assertions(1);

			const code = moduleFile("{ imports: [forwardRef(() => OrdersModule)] }");

			expect(lint(code).messages).toMatchObject([
				{
					column: 21,
					endColumn: 51,
					line: 3,
					message: IMPORT_ORDERS,
					messageId: "importDirectly",
					ruleId: RULE_ID
				}
			]);
		});

		it("reports the call in the imports a dynamic module returns", () => {
			expect.assertions(1);

			const code = lines(
				COMMON_IMPORT,
				"",
				"@Module({})",
				"export class UsersModule {",
				"\tstatic register() {",
				"\t\treturn { module: UsersModule, imports: [forwardRef(() => OrdersModule)] };",
				"\t}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ line: 6, message: IMPORT_ORDERS, ruleId: RULE_ID }]);
		});
	});

	describe("when the callback does not only return a plain name", () => {
		it.each([
			["a member of a namespace", "forwardRef(() => orders.OrdersModule)"],
			["a callback with several statements", "forwardRef(() => { register(); return OrdersModule; })"],
			["a callback defined elsewhere", "forwardRef(resolveOrders)"]
		])("reports %s without naming a target", (_, call) => {
			expect.assertions(1);

			expect(lint(moduleFile(`{ imports: [${call}] }`)).messages).toMatchObject([
				{ message: CIRCULAR_IMPORT, messageId: "circularImport", ruleId: RULE_ID }
			]);
		});

		it("reports an injected dependency without naming a target", () => {
			expect.assertions(1);

			const code = serviceFile([
				"\tconstructor(@Inject(forwardRef(() => orders.OrdersService)) orders: Orders) {}"
			]);

			expect(lint(code).messages).toMatchObject([
				{ message: CIRCULAR_DEPENDENCY, messageId: "circularDependency", ruleId: RULE_ID }
			]);
		});
	});

	describe("when the place of the call does not show its use", () => {
		it.each([
			["an entry of exports", moduleFile("{ exports: [forwardRef(() => OrdersModule)] }")],
			["a variable", lines(COMMON_IMPORT, "", "export const lazyOrders = forwardRef(() => OrdersModule);")]
		])("reports %s with the general message", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([
				{ message: CIRCULAR_DEPENDENCY, messageId: "circularDependency", ruleId: RULE_ID }
			]);
		});
	});

	describe("when forwardRef is imported under another name", () => {
		it("reports an alias", () => {
			expect.assertions(1);

			const code = moduleFile("{ imports: [lazy(() => OrdersModule)] }", [
				'import { forwardRef as lazy, Module } from "@nestjs/common";'
			]);

			expect(lint(code).messages).toMatchObject([{ message: IMPORT_ORDERS, ruleId: RULE_ID }]);
		});

		it("reports a member of a namespace import", () => {
			expect.assertions(1);

			const code = lines(
				'import * as nest from "@nestjs/common";',
				"",
				"@nest.Injectable()",
				"export class UsersService {",
				"\tconstructor(@nest.Inject(nest.forwardRef(() => OrdersService)) private readonly orders: OrdersService) {}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ message: INJECT_ORDERS, ruleId: RULE_ID }]);
		});
	});

	describe("when forwardRef is not the export of @nestjs/common", () => {
		it.each([
			[
				"a local function",
				[
					'import { Module } from "@nestjs/common";',
					"function forwardRef<T>(resolve: () => T): T {",
					"\treturn resolve();",
					"}"
				]
			],
			[
				"an import from another package",
				['import { Module } from "@nestjs/common";', 'import { forwardRef } from "@angular/core";']
			],
			["a name nothing declares", ['import { Module } from "@nestjs/common";']]
		])("accepts %s", (_, declarations) => {
			expect.assertions(1);

			const code = moduleFile("{ imports: [forwardRef(() => OrdersModule)] }", declarations);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the file does not call forwardRef", () => {
		it("accepts a direct injection and a direct import", () => {
			expect.assertions(1);

			const code = lines(
				COMMON_IMPORT,
				"",
				"@Injectable()",
				"export class UsersService {",
				"\tconstructor(@Inject(ORDERS) private readonly orders: OrdersService) {}",
				"}",
				"",
				"@Module({ imports: [OrdersModule], providers: [UsersService] })",
				"export class UsersModule {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a constructor parameter", serviceFile([ORDERS_PARAMETER])],
			["module metadata", moduleFile("{ imports: [forwardRef(() => OrdersModule)] }")]
		])("reports forwardRef() in %s and fixes nothing", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-forward-ref", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			[
				"a local forwardRef",
				moduleFile("{ imports: [forwardRef(() => OrdersModule)] }", [
					'import { Module } from "@nestjs/common";',
					"const forwardRef = <T>(resolve: () => T): T => resolve();"
				])
			],
			["a direct import", moduleFile("{ imports: [OrdersModule] }")]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-forward-ref", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
