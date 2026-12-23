import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noUnregisteredProviderExportsRule } from "./no-unregistered-provider-exports";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectMessages } from "./testing/project-messages";

const RULE_ID = "nestjs/no-unregistered-provider-exports";

const unregisteredExport = { messageId: "unregisteredExport", ruleId: RULE_ID };

/** Imported names, then the classes and the token the file declares itself. */
const PREAMBLE = [
	'import { forwardRef, Module } from "@nestjs/common";',
	'import { ConfigModule } from "@nestjs/config";',
	'import { buildModule, DatabaseModule, OrdersService, shared, USERS } from "./imported";',
	"class UsersService {}",
	"class UsersRepository {}",
	"class OrdersModule {}",
	'const CACHE = Symbol("cache");'
];

const MODULE_LINE = PREAMBLE.length + 1;

function message(token: string, module = "`UsersModule`"): string {
	return `\`${token}\` is exported but is neither provided nor imported by ${module}. Add it to \`providers\`, or remove the export.`;
}

/** A file with `UsersModule` under `@Module(metadata)`, and `members` as its body. */
function moduleFile(metadata: string, members: string[] = []): string {
	return lines(...PREAMBLE, `@Module(${metadata})`, "export class UsersModule {", ...members, "}");
}

/** A static method `name` of `UsersModule` returning `returned`. */
function staticMethod(name: string, returned: string): string[] {
	return [`\tstatic ${name}() {`, `\t\treturn ${returned};`, "\t}"];
}

describe("no-unregistered-provider-exports", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noUnregisteredProviderExportsRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noUnregisteredProviderExportsRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noUnregisteredProviderExportsRule.meta?.fixable).toBeUndefined();
			expect(noUnregisteredProviderExportsRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when `@Module` exports what it certainly neither provides nor imports", () => {
		it("reports the exported entry, without fixing it", () => {
			expect.assertions(2);

			const code = moduleFile("{ providers: [UsersService], exports: [UsersService, UsersRepository] }");
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...unregisteredExport,
					column: 62,
					endColumn: 77,
					line: MODULE_LINE,
					message: message("UsersRepository")
				}
			]);
			expect(result.output).toBe(code);
		});

		it.each([
			["a class of a module without providers", "{ exports: [UsersService] }", "UsersService"],
			["a string token", '{ providers: [UsersService], exports: ["users"] }', '"users"'],
			["a `Symbol` constant of the file", "{ providers: [UsersService], exports: [CACHE] }", "CACHE"],
			[
				"a provider object, on its `provide`",
				"{ providers: [UsersService], exports: [{ provide: USERS, useExisting: UsersService }] }",
				"USERS"
			],
			["a module that is not imported", "{ imports: [OrdersModule], exports: [UsersService] }", "UsersService"],
			[
				"a forward reference to a module that is not imported",
				"{ providers: [UsersService], exports: [forwardRef(() => OrdersModule)] }",
				"forwardRef(() => OrdersModule)"
			],
			[
				"the readable entry of exports with a spread",
				"{ providers: [UsersService], exports: [...shared, UsersRepository] }",
				"UsersRepository"
			],
			[
				"a class provided under another token only",
				"{ providers: [{ provide: USERS, useClass: UsersService }], exports: [UsersService] }",
				"UsersService"
			],
			[
				"a string token beside imports that cannot be read",
				'{ imports: [DatabaseModule, ConfigModule.forRoot()], providers: [UsersService], exports: ["users"] }',
				'"users"'
			]
		])("reports %s", (_, metadata, token) => {
			expect.assertions(1);

			expect(lint(moduleFile(metadata)).messages).toMatchObject([
				{ ...unregisteredExport, message: message(token) }
			]);
		});

		it("reports each such entry", () => {
			expect.assertions(1);

			const code = moduleFile("{ providers: [UsersService], exports: [CACHE, UsersService, UsersRepository] }");

			expect(lint(code).messages).toMatchObject([
				{ ...unregisteredExport, message: message("CACHE") },
				{ ...unregisteredExport, message: message("UsersRepository") }
			]);
		});

		it("names a class without a name `this module`", () => {
			expect.assertions(1);

			const code = lines(...PREAMBLE, "@Module({ exports: [UsersService] })", "export default class {}");

			expect(lint(code).messages).toMatchObject([
				{ ...unregisteredExport, message: message("UsersService", "this module") }
			]);
		});

		it("reports it beside a static method that is not about module metadata", () => {
			expect.assertions(1);

			const code = moduleFile("{ exports: [UsersService] }", staticMethod("defaults", "{ retries: 3 }"));

			expect(lint(code).messages).toMatchObject([{ ...unregisteredExport, message: message("UsersService") }]);
		});

		it("reports it beside readable static methods that do not provide it", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ exports: [CACHE] }",
				staticMethod("forRoot", "{ module: UsersModule, providers: [UsersService] }")
			);

			expect(lint(code).messages).toMatchObject([
				{ ...unregisteredExport, line: MODULE_LINE, message: message("CACHE") }
			]);
		});
	});

	describe("when an object a static method returns exports what the module neither provides nor imports", () => {
		it("reports the entry of the returned object", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ providers: [UsersService] }",
				staticMethod("forRoot", "{ module: UsersModule, exports: [UsersService, UsersRepository] }")
			);

			expect(lint(code).messages).toMatchObject([
				{ ...unregisteredExport, line: MODULE_LINE + 3, message: message("UsersRepository") }
			]);
		});

		it("reports an entry another static method provides", () => {
			expect.assertions(1);

			const code = moduleFile("{}", [
				...staticMethod("forRoot", "{ module: UsersModule, providers: [UsersService] }"),
				...staticMethod("forFeature", "{ module: this, exports: [UsersService] }")
			]);

			expect(lint(code).messages).toMatchObject([
				{ ...unregisteredExport, line: MODULE_LINE + 6, message: message("UsersService") }
			]);
		});
	});

	describe("when every export is provided or imported", () => {
		it.each([
			[
				"providers, tokens and modules",
				lines(
					"{",
					"\timports: [OrdersModule],",
					'\tproviders: [UsersService, { provide: CACHE, useValue: [] }, { provide: "users", useExisting: UsersService }],',
					'\texports: [UsersService, CACHE, "users", OrdersModule]',
					"}"
				)
			],
			[
				"a module imported through a forward reference",
				"{ imports: [forwardRef(() => OrdersModule)], exports: [OrdersModule] }"
			],
			[
				"a forward reference to an imported module",
				"{ imports: [OrdersModule], exports: [forwardRef(() => OrdersModule)] }"
			],
			[
				"a provider object for a provided token",
				lines(
					"{",
					"\tproviders: [{ provide: USERS, useValue: [] }],",
					"\texports: [{ provide: USERS, useValue: [] }]",
					"}"
				)
			],
			[
				"a provider object beside providers that cannot be read",
				lines(
					"{",
					"\tproviders: [...shared, OrdersService, { provide: USERS, useValue: [] }],",
					"\texports: [{ provide: USERS, useValue: [] }]",
					"}"
				)
			],
			["no export", "{ providers: [UsersService] }"],
			["empty metadata", "{}"]
		])("does not report %s", (_, metadata) => {
			expect.assertions(1);

			expect(lint(moduleFile(metadata)).messages).toStrictEqual([]);
		});

		it("does not report an export of a returned object that the decorator provides", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ providers: [UsersService] }",
				staticMethod(
					"forRoot",
					"{ module: UsersModule, providers: [{ provide: CACHE, useValue: [] }], exports: [UsersService, CACHE] }"
				)
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report an export of the decorator that a readable static method provides", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ exports: [CACHE] }",
				staticMethod("forRoot", "{ module: UsersModule, providers: [{ provide: CACHE, useValue: [] }] }")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when an imported name may be bound to a provider object or to a dynamic module", () => {
		it.each([
			[
				"an export beside an imported name in `providers`",
				"{ providers: [OrdersService], exports: [UsersService] }"
			],
			[
				"an export beside an imported name in `imports`",
				"{ imports: [DatabaseModule], exports: [UsersService] }"
			],
			[
				"an export beside a forward reference to an imported name",
				"{ imports: [forwardRef(() => DatabaseModule)], exports: [UsersService] }"
			],
			[
				"an export beside a call on a class in `imports`",
				"{ imports: [ConfigModule.forRoot()], exports: [UsersService] }"
			],
			["an exported imported name", "{ providers: [UsersService], exports: [OrdersService] }"],
			["an exported constant imported from another file", "{ providers: [UsersService], exports: [USERS] }"],
			["an exported call on a class", "{ providers: [UsersService], exports: [ConfigModule.forRoot()] }"],
			[
				"an exported forward reference to an imported name",
				"{ providers: [UsersService], exports: [forwardRef(() => DatabaseModule)] }"
			],
			[
				"a module that lists imported names only",
				lines(
					"{",
					"\timports: [DatabaseModule, ConfigModule.forRoot()],",
					"\tproviders: [OrdersService, { provide: USERS, useExisting: OrdersService }],",
					"\texports: [OrdersService, USERS, DatabaseModule, ConfigModule]",
					"}"
				)
			]
		])("does not report %s", (_, metadata) => {
			expect.assertions(1);

			expect(lint(moduleFile(metadata)).messages).toStrictEqual([]);
		});
	});

	describe("when the providers or the imports cannot be read as a whole", () => {
		it.each([
			["a spread in `providers`", "{ providers: [...shared], exports: [UsersService] }"],
			["`providers` held by a variable", "{ providers: shared, exports: [UsersService] }"],
			["a spread in `imports`", "{ imports: [...shared], exports: [UsersService] }"],
			["a provider that is a call", "{ providers: [buildModule()], exports: [UsersService] }"],
			["an import that is a call", "{ imports: [buildModule()], exports: [UsersService] }"],
			[
				"a provider object whose token cannot be read",
				"{ providers: [{ provide: shared.token, useValue: 1 }], exports: [UsersService] }"
			],
			["a spread in the metadata", "{ ...shared, exports: [UsersService] }"],
			["metadata held by a variable", "shared"]
		])("does not report %s", (_, metadata) => {
			expect.assertions(1);

			expect(lint(moduleFile(metadata)).messages).toStrictEqual([]);
		});

		it("does not report an export of a returned object whose own providers have a spread", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ providers: [UsersService] }",
				staticMethod("forRoot", "{ module: UsersModule, providers: [...shared], exports: [CACHE] }")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report an export of a returned object under a decorator whose providers have a spread", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ providers: [...shared] }",
				staticMethod("forRoot", "{ module: UsersModule, exports: [CACHE] }")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a static method may return metadata that cannot be read", () => {
		it("does not report an export of the decorator for a method that returns a call", () => {
			expect.assertions(1);

			const code = moduleFile("{ exports: [CACHE] }", [
				"\tstatic forRoot(): DynamicModule {",
				"\t\treturn buildModule();",
				"\t}"
			]);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report an export of the decorator for a method annotated `Promise<DynamicModule>`", () => {
			expect.assertions(1);

			const code = moduleFile("{ exports: [CACHE] }", [
				"\tstatic async forRootAsync(): Promise<DynamicModule> {",
				"\t\treturn buildModule();",
				"\t}"
			]);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the module class extends another", () => {
		it("does not report an export of the decorator", () => {
			expect.assertions(1);

			const code = lines(
				...PREAMBLE,
				"@Module({ exports: [CACHE] })",
				"export class UsersModule extends OrdersModule {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report an export of an object a static method returns", () => {
			expect.assertions(1);

			const code = lines(
				...PREAMBLE,
				"@Module({ providers: [UsersService] })",
				"export class UsersModule extends OrdersModule {",
				...staticMethod("forRoot", "{ module: UsersModule, exports: [UsersRepository] }"),
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the token of an export is not certain", () => {
		it.each([
			["a member of an object", "{ providers: [UsersService], exports: [shared.token] }"],
			["a call", "{ providers: [UsersService], exports: [buildModule()] }"],
			["exports held by a variable", "{ providers: [UsersService], exports: shared }"]
		])("does not report %s", (_, metadata) => {
			expect.assertions(1);

			expect(lint(moduleFile(metadata)).messages).toStrictEqual([]);
		});
	});

	describe("when the object is not the metadata of the class", () => {
		it("does not report an object a static method returns for another class", () => {
			expect.assertions(1);

			const code = moduleFile("{}", staticMethod("forRoot", "{ module: OrdersModule, exports: [CACHE] }"));

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report a class without `@Module` of `@nestjs/common`", () => {
			expect.assertions(1);

			const code = lines(
				'import { Module } from "./decorators";',
				"class UsersService {}",
				"@Module({ exports: [UsersService] })",
				"export class UsersModule {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("in a TypeScript project", { timeout: 60_000 }, () => {
		describe("when a module exports a class of another file that it neither provides nor imports", () => {
			it("reports that class alone beside a provided one", () => {
				expect.assertions(1);

				expect(projectMessages("users/users.module.ts")).toStrictEqual([message("UsersRepository")]);
			});

			it("reports a class that only shares its name with the provided one", () => {
				expect.assertions(1);

				expect(projectMessages("accounts/accounts.module.ts")).toStrictEqual([
					message("DirectoryUsersService", "`AccountsModule`")
				]);
			});

			it("reports a class reached through a barrel, and accepts the provided class imported another way", () => {
				expect.assertions(1);

				expect(projectMessages("users/barrel.module.ts")).toStrictEqual([
					message("UsersRepository", "`BarrelModule`")
				]);
			});

			it("reports a class beside a provider object listed by name and providers spread from a constant", () => {
				expect.assertions(1);

				expect(projectMessages("cache/listed.module.ts")).toStrictEqual([
					message("MemoryCache", "`ListedCacheModule`")
				]);
			});

			it("reports a module that is not imported and a provider of an imported module, not a re-exported module", () => {
				expect.assertions(1);

				expect(projectMessages("orders/orders.module.ts")).toStrictEqual([
					message("DatabaseModule", "`ReportsModule`"),
					message("Connection", "`InvoicesModule`")
				]);
			});
		});

		describe("when the exported token is the one of a provider object another file holds", () => {
			it("does not report it", () => {
				expect.assertions(1);

				expect(projectMessages("cache/cache.module.ts")).toStrictEqual([]);
			});
		});

		describe("when the providers are a call or the spread of a call", () => {
			it("does not report an export they may register", () => {
				expect.assertions(1);

				expect(projectMessages("cache/unreadable.module.ts")).toStrictEqual([]);
			});
		});

		describe("when the linted text is an unsaved edit that provides the export", () => {
			it("does not report it", () => {
				expect.assertions(1);

				const messages = projectMessages("users/users.module.ts", (text) =>
					text.replace("providers: [UsersService]", "providers: [UsersService, UsersRepository]")
				);

				expect(messages).toStrictEqual([]);
			});
		});

		describe("under Oxlint", () => {
			it("reports a class of another file that is not provided", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("users/users.module.ts")).toStrictEqual([message("UsersRepository")]);
			});

			it("accepts the token of a provider object another file holds", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("cache/cache.module.ts")).toStrictEqual([]);
			});
		});
	});

	describe("with Oxlint", () => {
		it.each([
			[
				"an export of `@Module` that is not provided",
				moduleFile("{ providers: [UsersService], exports: [UsersService, UsersRepository] }")
			],
			[
				"an export of a returned object that is not provided",
				moduleFile(
					"{ providers: [UsersService] }",
					staticMethod("forRoot", "{ module: UsersModule, exports: [CACHE] }")
				)
			],
			["a string token that is not provided", moduleFile('{ imports: [DatabaseModule], exports: ["users"] }')]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-unregistered-provider-exports", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["a re-exported module", moduleFile("{ imports: [OrdersModule], exports: [OrdersModule] }")],
			[
				"an export of a returned object that the decorator provides",
				moduleFile(
					"{ providers: [UsersService] }",
					staticMethod("forRoot", "{ module: UsersModule, exports: [UsersService] }")
				)
			],
			[
				"an export beside an imported name in `providers`",
				moduleFile("{ providers: [OrdersService], exports: [UsersService] }")
			]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-unregistered-provider-exports", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
