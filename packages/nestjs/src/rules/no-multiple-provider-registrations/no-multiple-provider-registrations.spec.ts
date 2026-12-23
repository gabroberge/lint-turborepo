import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noMultipleProviderRegistrationsRule } from "./no-multiple-provider-registrations";
import type { Options } from "./testing/lint";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectFile } from "./testing/project-file";
import { projectMessages } from "./testing/project-messages";

const RULE_ID = "nestjs/no-multiple-provider-registrations";

/**
 * The file of the fixture project whose content the cases replace. The
 * modules of a case provide classes the case declares itself, `Reflector`,
 * which no file of the project provides, or `UsersService`, whose owner the
 * project already has: the files of the project are reported the same
 * whatever case was linted before them.
 */
const LINTED_FILE = "decided.module.ts";

/** Imported names, then a provider of each scope the file declares itself. `./providers` is a file of the fixture project. */
const PREAMBLE = [
	'import { forwardRef, Injectable, Module, Scope } from "@nestjs/common";',
	'import { Reflector } from "@nestjs/core";',
	'import { Test } from "@nestjs/testing";',
	'import { UsersService as Users } from "./providers";',
	"@Injectable()",
	"class Clock {}",
	"@Injectable({ scope: Scope.REQUEST })",
	"class Session {}",
	"@Injectable({ scope: Scope.TRANSIENT })",
	"class RequestLogger {}",
	"const CONFIGURED = { scope: Scope.TRANSIENT };",
	"@Injectable(CONFIGURED)",
	"class ConfiguredLogger {}",
	"class Plain {}",
	"const SHARED = [Clock];",
	"declare function build(): never[];"
];

/** The line of the `@Module()` of the second module of a file whose first module has no member. */
const SECOND_MODULE_LINE = PREAMBLE.length + 4;

/** A file of the project with the declarations given after the preamble. */
function file(...declarations: string[][]): string {
	return lines(...PREAMBLE, ...declarations.flat());
}

/** The module `name` under `@Module(metadata)`, with `members` as its body. */
function moduleClass(name: string, metadata: string, members: string[] = []): string[] {
	return [`@Module(${metadata})`, `export class ${name} {`, ...members, "}"];
}

function owned(name: string, owner: string): string {
	return `\`${name}\` is also provided by \`${owner}\`, so each module gets its own instance. Import \`${owner}\`, which exports it, instead of providing it again.`;
}

function provided(name: string, modules: string): string {
	return `\`${name}\` is also provided by ${modules}, so each module gets its own instance. Provide it in one module that exports it, and import that module in the others.`;
}

/** The messages for `code` as the content of a file of the fixture project, in source order. */
function reported(code: string, options?: Options): string[] {
	return projectMessages(LINTED_FILE, code, options);
}

/** The messages for `reported.module.ts` of the fixture project, in source order. */
function reportedEntries(): string[] {
	return [
		owned("UsersService", "UsersModule"),
		provided("Clock", "`BillingModule` and `StorageModule`"),
		provided("AuditService", "`BillingModule`"),
		provided("Logger", "`BillingModule`")
	];
}

/** A static method `forRoot` of the module `name` returning `metadata` for it. */
function staticMethod(name: string, metadata: string): string[] {
	return ["\tstatic forRoot() {", `\t\treturn { module: ${name}, ${metadata} };`, "\t}"];
}

/** Two modules, with the metadata given for each. */
function twoModules(first: string, second: string): string {
	return file(moduleClass("FirstModule", first), moduleClass("SecondModule", second));
}

describe("no-multiple-provider-registrations", { timeout: 60_000 }, () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(noMultipleProviderRegistrationsRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(noMultipleProviderRegistrationsRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers no fix and no suggestion", () => {
			expect.assertions(2);

			expect(noMultipleProviderRegistrationsRule.meta?.fixable).toBeUndefined();
			expect(noMultipleProviderRegistrationsRule.meta?.hasSuggestions).toBeUndefined();
		});

		it("allows no provider by default", () => {
			expect.assertions(1);

			expect(noMultipleProviderRegistrationsRule.meta?.defaultOptions).toStrictEqual([{ allowedProviders: [] }]);
		});
	});

	describe("when exactly one of the modules that provide a class exports it", () => {
		it("reports the entry of the other module, without fixing it", () => {
			expect.assertions(2);

			const code = twoModules("{ providers: [Clock], exports: [Clock] }", "{ providers: [Clock] }");
			const result = lint(code, projectFile(LINTED_FILE));

			expect(result.messages).toMatchObject([
				{
					column: 23,
					endColumn: 28,
					line: SECOND_MODULE_LINE,
					message: owned("Clock", "FirstModule"),
					messageId: "ownedElsewhere",
					ruleId: RULE_ID
				}
			]);
			expect(result.output).toBe(code);
		});

		it("names the exporting module in each of the others", () => {
			expect.assertions(1);

			const code = file(
				moduleClass("FirstModule", "{ providers: [Clock] }"),
				moduleClass("SecondModule", "{ providers: [Clock], exports: [Clock] }"),
				moduleClass("ThirdModule", "{ providers: [Clock] }")
			);

			expect(reported(code)).toStrictEqual([owned("Clock", "SecondModule"), owned("Clock", "SecondModule")]);
		});

		it("reads an export written behind forwardRef", () => {
			expect.assertions(1);

			const code = twoModules(
				"{ providers: [Clock] }",
				"{ providers: [Clock], exports: [forwardRef(() => Clock)] }"
			);

			expect(reported(code)).toStrictEqual([owned("Clock", "SecondModule")]);
		});

		it("names a class of another file by the name it is declared under", () => {
			expect.assertions(1);

			const code = file(moduleClass("FirstModule", "{ providers: [Users] }"));

			expect(reported(code)).toStrictEqual([owned("UsersService", "UsersModule")]);
		});
	});

	describe("when the modules that provide a class show no single owner", () => {
		it.each([
			["none exports it", "{ providers: [Clock] }", "{ providers: [Clock] }"],
			["each exports it", "{ providers: [Clock], exports: [Clock] }", "{ providers: [Clock], exports: [Clock] }"],
			[
				"the exports of one cannot be read",
				"{ providers: [Clock], exports: [Clock] }",
				"{ providers: [Clock], exports: build() }"
			]
		])("reports each entry, naming the other module, when %s", (_, first, second) => {
			expect.assertions(1);

			expect(reported(twoModules(first, second))).toStrictEqual([
				provided("Clock", "`SecondModule`"),
				provided("Clock", "`FirstModule`")
			]);
		});

		it("names the other modules in alphabetical order", () => {
			expect.assertions(1);

			const code = file(
				moduleClass("ThirdModule", "{ providers: [Clock] }"),
				moduleClass("SecondModule", "{ providers: [Clock] }"),
				moduleClass("FirstModule", "{ providers: [Clock] }")
			);

			expect(reported(code)).toStrictEqual([
				provided("Clock", "`FirstModule` and `SecondModule`"),
				provided("Clock", "`FirstModule` and `ThirdModule`"),
				provided("Clock", "`SecondModule` and `ThirdModule`")
			]);
		});
	});

	describe("when a static method returns providers for its module", () => {
		it("reports the entry of the returned object, and counts it for the other module", () => {
			expect.assertions(1);

			const code = file(
				moduleClass("FirstModule", "{}", staticMethod("FirstModule", "providers: [Clock]")),
				moduleClass("SecondModule", "{ providers: [Clock] }")
			);

			expect(reported(code)).toStrictEqual([
				provided("Clock", "`SecondModule`"),
				provided("Clock", "`FirstModule`")
			]);
		});

		it("reads the exports of the returned object", () => {
			expect.assertions(1);

			const code = file(
				moduleClass("FirstModule", "{}", staticMethod("FirstModule", "providers: [Clock], exports: [Clock]")),
				moduleClass("SecondModule", "{ providers: [Clock] }")
			);

			expect(reported(code)).toStrictEqual([owned("Clock", "FirstModule")]);
		});
	});

	describe("when a module provides the class through a constant array", () => {
		it("reports the entry of the other module alone", () => {
			expect.assertions(1);

			const code = twoModules("{ providers: SHARED }", "{ providers: [Clock] }");

			expect(reported(code)).toStrictEqual([provided("Clock", "`FirstModule`")]);
		});
	});

	describe("when the class shares its instance among the consumers of a module", () => {
		it.each([
			["a request-scoped provider", "Session"],
			["a class without a decorator", "Plain"],
			["a class of a package", "Reflector"]
		])("reports %s that two modules provide", (_, name) => {
			expect.assertions(1);

			const code = twoModules(`{ providers: [${name}] }`, `{ providers: [${name}] }`);

			expect(reported(code)).toStrictEqual([provided(name, "`SecondModule`"), provided(name, "`FirstModule`")]);
		});
	});

	describe("when the class may be instantiated for each consumer", () => {
		it.each([
			["a transient provider", "RequestLogger"],
			["a provider whose scope cannot be read", "ConfiguredLogger"]
		])("reports nothing for %s that two modules provide", (_, name) => {
			expect.assertions(1);

			const code = twoModules(`{ providers: [${name}] }`, `{ providers: [${name}] }`);

			expect(reported(code)).toStrictEqual([]);
		});
	});

	describe("when allowedProviders lists names", () => {
		const code = twoModules("{ providers: [Clock, Reflector, Users] }", "{ providers: [Clock, Reflector] }");

		it("reports nothing for a listed class, of the project or of a package", () => {
			expect.assertions(1);

			expect(reported(code, { allowedProviders: ["Reflector", "Clock"] })).toStrictEqual([
				owned("UsersService", "UsersModule")
			]);
		});

		it("matches the name the class is declared under, not the name the file imports it under", () => {
			expect.assertions(2);

			expect(reported(code, { allowedProviders: ["Clock", "Reflector", "UsersService"] })).toStrictEqual([]);
			expect(reported(code, { allowedProviders: ["Clock", "Reflector", "Users"] })).toStrictEqual([
				owned("UsersService", "UsersModule")
			]);
		});

		it("still reports the classes that are not listed", () => {
			expect.assertions(1);

			expect(reported(code, { allowedProviders: ["UsersService"] })).toStrictEqual([
				provided("Clock", "`SecondModule`"),
				provided("Reflector", "`SecondModule`"),
				provided("Clock", "`FirstModule`"),
				provided("Reflector", "`FirstModule`")
			]);
		});
	});

	describe("when one module alone provides the class", () => {
		it.each([
			[
				"a provider object of another module provides it",
				'{ providers: [{ provide: Clock, useClass: Clock }, { provide: "clock", useExisting: Clock }] }'
			],
			["another module names it behind forwardRef", "{ providers: [forwardRef(() => Clock)] }"],
			["another module names it in controllers and in exports", "{ controllers: [Clock], exports: [Clock] }"],
			["another module names another class", "{ providers: [Session] }"]
		])("reports nothing when %s", (_, other) => {
			expect.assertions(1);

			expect(reported(twoModules("{ providers: [Clock] }", other))).toStrictEqual([]);
		});

		it("reports nothing when it names the class several times", () => {
			expect.assertions(1);

			const code = file(
				moduleClass(
					"FirstModule",
					"{ providers: [Clock, Clock] }",
					staticMethod("FirstModule", "providers: [Clock]")
				)
			);

			expect(reported(code)).toStrictEqual([]);
		});

		it("reports nothing when a testing module provides it too", () => {
			expect.assertions(1);

			const code = file(moduleClass("FirstModule", "{ providers: [Clock] }"), [
				"export const testing = Test.createTestingModule({ providers: [Clock] });"
			]);

			expect(reported(code)).toStrictEqual([]);
		});
	});

	describe("when the class with providers is not a module", () => {
		it("reports nothing", () => {
			expect.assertions(1);

			const code = file(moduleClass("FirstModule", "{ providers: [Clock] }"), [
				"@Injectable({ providers: [Clock] })",
				"export class Lookalike {}"
			]);

			expect(reported(code)).toStrictEqual([]);
		});
	});

	describe("in the files of the fixture project", () => {
		describe("a module that provides classes other modules provide", () => {
			it("reports each of them, and tells to import the one module that exports a class", () => {
				expect.assertions(1);

				expect(projectMessages("reported.module.ts")).toStrictEqual(reportedEntries());
			});

			it("reports the same entries under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("reported.module.ts").toSorted()).toStrictEqual(
					reportedEntries().toSorted()
				);
			});

			it("reports nothing for the classes allowedProviders lists", () => {
				expect.assertions(1);

				const options = { allowedProviders: ["Logger", "Clock", "AuditService"] };

				expect(projectMessages("reported.module.ts", undefined, options)).toStrictEqual([
					owned("UsersService", "UsersModule")
				]);
			});

			it("leaves out transient providers, provider objects and classes whose scope cannot be read", () => {
				expect.assertions(1);

				expect(projectMessages("billing.module.ts")).toStrictEqual([
					provided("Clock", "`OrdersModule` and `StorageModule`"),
					provided("AuditService", "`OrdersModule`"),
					provided("Logger", "`OrdersModule`")
				]);
			});

			it("reports the entry of the object a static method returns", () => {
				expect.assertions(1);

				expect(projectMessages("storage.module.ts")).toStrictEqual([
					provided("Clock", "`BillingModule` and `OrdersModule`")
				]);
			});
		});

		describe("the one module that exports a class other modules provide", () => {
			it("reports nothing", () => {
				expect.assertions(1);

				expect(projectMessages("users.module.ts")).toStrictEqual([]);
			});
		});

		describe("a module whose classes no other module provides by name", () => {
			it("reports nothing, a testing module and a provider object aside", () => {
				expect.assertions(1);

				expect(projectMessages("accepted.module.ts")).toStrictEqual([]);
			});

			it("reports nothing under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("accepted.module.ts")).toStrictEqual([]);
			});
		});

		describe("a module whose providers name no class", () => {
			it("reports nothing", () => {
				expect.assertions(1);

				expect(projectMessages(LINTED_FILE)).toStrictEqual([]);
			});
		});
	});

	describe("outside any TypeScript project", () => {
		const code = twoModules("{ providers: [Clock] }", "{ providers: [Clock] }");

		it("reports nothing", () => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("reports nothing under Oxlint", () => {
			expect.assertions(1);

			expect(lintWithOxlint("no-multiple-provider-registrations", code)).toStrictEqual({
				output: code,
				status: 0
			});
		});
	});
});
