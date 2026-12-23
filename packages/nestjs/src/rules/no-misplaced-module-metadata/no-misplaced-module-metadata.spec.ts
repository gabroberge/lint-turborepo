import { applySuggestion, lines } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noMisplacedModuleMetadataRule } from "./no-misplaced-module-metadata";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectFile } from "./testing/project-file";
import { projectMessages } from "./testing/project-messages";

const RULE_ID = "nestjs/no-misplaced-module-metadata";

/** Imported names, then a class of each kind the file declares itself. */
const PREAMBLE = [
	'import { Catch, Controller, forwardRef, Global, Injectable, Module } from "@nestjs/common";',
	'import { ImportedService, shared } from "./imported";',
	"@Injectable()",
	"class UsersService {}",
	'@Controller("users")',
	"class UsersController {}",
	"@Module({})",
	"class DatabaseModule {}",
	"@Catch()",
	"class UsersFilter {}",
	"@Injectable()",
	'@Controller("hybrid")',
	"class HybridController {}",
	"@Injectable()",
	"@Module({})",
	"class InjectableModule {}",
	'@Controller("module")',
	"@Module({})",
	"class ControllerModule {}",
	"@Global()",
	"class Marked {}",
	"class Clock {}"
];

const MODULE_LINE = PREAMBLE.length + 1;

function controllerAsProvider(name: string): string {
	return `\`${name}\` is a controller, and in \`providers\` its routes are not registered. Move it to \`controllers\`.`;
}

function misplaced(name: string, kind: string, expected: string, target: string): string {
	return `\`${name}\` is ${kind}, not ${expected}. Move it to \`${target}\`.`;
}

function moduleAsProvider(name: string): string {
	return `\`${name}\` is a module, and in \`providers\` it is instantiated as a plain provider: nothing it declares is registered. Move it to \`imports\`.`;
}

/** A file with `AppModule` under `@Module(metadata)`, and `members` as its body. */
function moduleFile(metadata: string, members: string[] = []): string {
	return lines(...PREAMBLE, `@Module(${metadata})`, "export class AppModule {", ...members, "}");
}

/** The messages for `reported.module.ts` of the fixture project, in source order. */
function reportedEntries(): string[] {
	return [
		misplaced("UsersService", "a provider", "a module", "providers"),
		misplaced("UsersController", "a controller", "a module", "controllers"),
		misplaced("UsersFilter", "a provider", "a module", "providers"),
		"`HybridController` is a controller and a provider, not a module. Remove it from `imports`.",
		misplaced("UsersService", "a provider", "a controller", "providers"),
		misplaced("OrdersModule", "a module", "a controller", "imports"),
		moduleAsProvider("DatabaseModule"),
		controllerAsProvider("UsersController")
	];
}

/** A static method `forRoot` of `AppModule` returning `returned`. */
function staticMethod(returned: string): string[] {
	return ["\tstatic forRoot() {", `\t\treturn ${returned};`, "\t}"];
}

/** `code`, linted under `filename`, once the suggestion of its first report is applied. */
function suggested(code: string, filename?: string): string {
	const [first] = lint(code, filename).messages;
	if (first === undefined) {
		throw new Error("nothing is reported");
	}

	return applySuggestion(code, first);
}

/** The description of each suggestion of each report for `code`, in order. */
function suggestionsFor(code: string): string[][] {
	return lint(code).messages.map((message) => (message.suggestions ?? []).map((suggestion) => suggestion.desc));
}

describe("no-misplaced-module-metadata", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noMisplacedModuleMetadataRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noMisplacedModuleMetadataRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers suggestions and no autofix", () => {
			expect.assertions(2);

			expect(noMisplacedModuleMetadataRule.meta?.hasSuggestions).toBe(true);
			expect(noMisplacedModuleMetadataRule.meta?.fixable).toBeUndefined();
		});

		it("takes no option", () => {
			expect.assertions(1);

			expect(noMisplacedModuleMetadataRule.meta?.schema).toStrictEqual([]);
		});
	});

	describe("when providers lists a module of the file", () => {
		it("reports the entry, without fixing it", () => {
			expect.assertions(2);

			const code = moduleFile("{ providers: [UsersService, DatabaseModule] }");
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					column: 37,
					endColumn: 51,
					line: MODULE_LINE,
					message: moduleAsProvider("DatabaseModule"),
					messageId: "moduleAsProvider",
					ruleId: RULE_ID,
					suggestions: [{ desc: "Move `DatabaseModule` to `imports`.", messageId: "moveEntry" }]
				}
			]);
			expect(result.output).toBe(code);
		});

		it("suggests moving it to imports, which it adds", () => {
			expect.assertions(1);

			expect(suggested(moduleFile("{ providers: [UsersService, DatabaseModule] }"))).toBe(
				moduleFile("{ providers: [UsersService], imports: [DatabaseModule] }")
			);
		});

		it("suggests moving it to the end of the imports the module has", () => {
			expect.assertions(1);

			expect(suggested(moduleFile("{ imports: [shared], providers: [DatabaseModule, UsersService] }"))).toBe(
				moduleFile("{ imports: [shared, DatabaseModule], providers: [UsersService] }")
			);
		});
	});

	describe("when providers lists a controller of the file", () => {
		it("reports the entry", () => {
			expect.assertions(1);

			expect(lint(moduleFile("{ providers: [UsersController] }")).messages).toMatchObject([
				{ message: controllerAsProvider("UsersController"), messageId: "controllerAsProvider" }
			]);
		});

		it("suggests moving it to controllers", () => {
			expect.assertions(1);

			expect(suggested(moduleFile("{ providers: [UsersController] }"))).toBe(
				moduleFile("{ providers: [], controllers: [UsersController] }")
			);
		});
	});

	describe("when imports lists a class of the file that is not a module", () => {
		it.each([
			["a provider", "UsersService", misplaced("UsersService", "a provider", "a module", "providers")],
			["an exception filter", "UsersFilter", misplaced("UsersFilter", "a provider", "a module", "providers")],
			["a controller", "UsersController", misplaced("UsersController", "a controller", "a module", "controllers")]
		])("reports %s", (_, entry, message) => {
			expect.assertions(1);

			expect(lint(moduleFile(`{ imports: [${entry}] }`)).messages).toMatchObject([
				{ message, messageId: "misplaced" }
			]);
		});

		it("suggests moving a provider to providers", () => {
			expect.assertions(1);

			expect(suggested(moduleFile("{ imports: [UsersService, DatabaseModule] }"))).toBe(
				moduleFile("{ imports: [DatabaseModule], providers: [UsersService] }")
			);
		});

		it("reports a provider behind forwardRef on the call, without a suggestion", () => {
			expect.assertions(2);

			const code = moduleFile("{ imports: [forwardRef(() => UsersService)] }");

			expect(lint(code).messages).toMatchObject([
				{
					column: 21,
					endColumn: 51,
					message: misplaced("UsersService", "a provider", "a module", "providers")
				}
			]);
			expect(suggestionsFor(code)).toStrictEqual([[]]);
		});

		it("reports a controller that is a provider too, without a suggestion", () => {
			expect.assertions(2);

			const code = moduleFile("{ imports: [HybridController] }");

			expect(lint(code).messages).toMatchObject([
				{
					message:
						"`HybridController` is a controller and a provider, not a module. Remove it from `imports`.",
					messageId: "severalRoles"
				}
			]);
			expect(suggestionsFor(code)).toStrictEqual([[]]);
		});
	});

	describe("when imports lists a module of the file that is a provider too", () => {
		it("reports the entry, without a suggestion", () => {
			expect.assertions(2);

			const code = moduleFile("{ imports: [DatabaseModule, InjectableModule] }");

			expect(lint(code).messages).toMatchObject([
				{
					message:
						"`InjectableModule` is a module, but it also carries `@Injectable()`, which Nest refuses in `imports` at startup. Remove `@Injectable()` from the class.",
					messageId: "refusedModule"
				}
			]);
			expect(suggestionsFor(code)).toStrictEqual([[]]);
		});
	});

	describe("when imports lists a module of the file that is a controller too", () => {
		it("names the decorator of the controller", () => {
			expect.assertions(1);

			expect(lint(moduleFile("{ imports: [ControllerModule] }")).messages).toMatchObject([
				{
					message:
						"`ControllerModule` is a module, but it also carries `@Controller()`, which Nest refuses in `imports` at startup. Remove `@Controller()` from the class.",
					messageId: "refusedModule"
				}
			]);
		});
	});

	describe("when controllers lists a class of the file that is not a controller", () => {
		it.each([
			["a provider", "UsersService", misplaced("UsersService", "a provider", "a controller", "providers")],
			["a module", "DatabaseModule", misplaced("DatabaseModule", "a module", "a controller", "imports")]
		])("reports %s", (_, entry, message) => {
			expect.assertions(1);

			expect(lint(moduleFile(`{ controllers: [${entry}] }`)).messages).toMatchObject([
				{ message, messageId: "misplaced" }
			]);
		});

		it("suggests moving a provider to providers", () => {
			expect.assertions(1);

			expect(suggested(moduleFile("{ controllers: [UsersController, UsersService], providers: [] }"))).toBe(
				moduleFile("{ controllers: [UsersController], providers: [UsersService] }")
			);
		});
	});

	describe("when several entries are misplaced", () => {
		it("reports each of them", () => {
			expect.assertions(1);

			const code = moduleFile("{ imports: [UsersService], providers: [DatabaseModule, UsersController] }");

			expect(lint(code).messages).toMatchObject([
				{ message: misplaced("UsersService", "a provider", "a module", "providers") },
				{ message: moduleAsProvider("DatabaseModule") },
				{ message: controllerAsProvider("UsersController") }
			]);
		});
	});

	describe("when a static method returns module metadata for the class", () => {
		it("reports a misplaced entry of the returned object", () => {
			expect.assertions(1);

			const code = moduleFile("{}", staticMethod("{ module: AppModule, providers: [DatabaseModule] }"));

			expect(lint(code).messages).toMatchObject([{ message: moduleAsProvider("DatabaseModule") }]);
		});

		it("suggests moving it inside the returned object", () => {
			expect.assertions(1);

			const code = moduleFile("{}", staticMethod("{ module: AppModule, providers: [DatabaseModule] }"));

			expect(suggested(code)).toBe(
				moduleFile("{}", staticMethod("{ module: AppModule, providers: [], imports: [DatabaseModule] }"))
			);
		});
	});

	describe("when the destination of the entry cannot be written", () => {
		it.each([
			["a destination set to a name", "{ imports: shared, providers: [DatabaseModule] }"],
			["an entry under a type assertion", "{ providers: [DatabaseModule as never] }"]
		])("reports the entry without a suggestion for %s", (_, metadata) => {
			expect.assertions(2);

			const code = moduleFile(metadata);

			expect(lint(code).messages).toMatchObject([{ message: moduleAsProvider("DatabaseModule") }]);
			expect(suggestionsFor(code)).toStrictEqual([[]]);
		});
	});

	describe("when each class is in an array that takes it", () => {
		it.each([
			[
				"a module, a controller and a provider",
				"{ imports: [DatabaseModule, forwardRef(() => DatabaseModule)], controllers: [UsersController], providers: [UsersService, UsersFilter] }"
			],
			["a controller that is a provider too, in providers", "{ providers: [HybridController] }"],
			["a controller that is a provider too, in controllers", "{ controllers: [HybridController] }"],
			["a module that is a provider too, in providers", "{ providers: [InjectableModule] }"],
			["any class in exports", "{ exports: [DatabaseModule, UsersService, UsersController] }"]
		])("reports nothing for %s", (_, metadata) => {
			expect.assertions(1);

			expect(lint(moduleFile(metadata)).messages).toStrictEqual([]);
		});
	});

	describe("when the entry shows no kind of class", () => {
		it.each([
			["a class without a decorator", "{ imports: [Clock], controllers: [Clock], providers: [Clock] }"],
			["a class under a decorator that gives no role", "{ imports: [Marked], controllers: [Marked] }"],
			["an imported class, without a project", "{ imports: [ImportedService] }"],
			["a name that is not declared", "{ imports: [Unknown], providers: [Unknown] }"],
			["a dynamic module call", "{ providers: [DatabaseModule.forRoot()] }"],
			["a provider object", '{ providers: [{ provide: "users", useClass: UsersController }] }'],
			["a spread", "{ providers: [...shared] }"],
			["a forward reference outside imports", "{ providers: [forwardRef(() => DatabaseModule)] }"]
		])("reports nothing for %s", (_, metadata) => {
			expect.assertions(1);

			expect(lint(moduleFile(metadata)).messages).toStrictEqual([]);
		});

		it("reports nothing for a class that is not a module", () => {
			expect.assertions(1);

			const code = lines(
				...PREAMBLE,
				"@Injectable({ providers: [DatabaseModule] })",
				"export class AppModule {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("in a TypeScript project", { timeout: 60_000 }, () => {
		describe("a module that lists misplaced classes of other files", () => {
			it("reports each entry, read through a barrel", () => {
				expect.assertions(1);

				expect(projectMessages("reported.module.ts")).toStrictEqual(reportedEntries());
			});

			it("reports the same entries under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("reported.module.ts").toSorted()).toStrictEqual(
					reportedEntries().toSorted()
				);
			});

			it("suggests moving an imported class", () => {
				expect.assertions(1);

				const file = projectFile("reported.module.ts");
				const code = readFileSync(file, "utf8");

				expect(suggested(code, file)).toBe(
					code
						.replace("imports: [UsersService, ", "imports: [")
						.replace(
							"providers: [DatabaseModule, UsersController]",
							"providers: [DatabaseModule, UsersController, UsersService]"
						)
				);
			});
		});

		describe("a module whose classes are where Nest takes them, or show no kind", () => {
			it("reports nothing", () => {
				expect.assertions(1);

				expect(projectMessages("accepted.module.ts")).toStrictEqual([]);
			});

			it("reports nothing under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("accepted.module.ts")).toStrictEqual([]);
			});
		});

		describe("a module with nothing that may name a class", () => {
			it("reports nothing", () => {
				expect.assertions(1);

				expect(projectMessages("decided.module.ts")).toStrictEqual([]);
			});
		});

		describe("an unsaved edit of a module", () => {
			it("reports a class of the project the edit lists in the wrong array", () => {
				expect.assertions(1);

				const text = lines(
					'import { Module } from "@nestjs/common";',
					'import { DatabaseModule } from "./database.module";',
					'import { UsersController as Users } from "./users/users.controller";',
					"@Module({ providers: [DatabaseModule, Users] })",
					"export class DecidedModule {}"
				);

				expect(projectMessages("decided.module.ts", text)).toStrictEqual([
					moduleAsProvider("DatabaseModule"),
					controllerAsProvider("Users")
				]);
			});

			it("reports nothing for a name that resolves to no file, and for a class of a dependency", () => {
				expect.assertions(1);

				const text = lines(
					'import { Module } from "@nestjs/common";',
					'import { DiscoveryModule } from "@nestjs/core";',
					'import { Missing } from "./missing";',
					"@Module({ providers: [Missing, DiscoveryModule], controllers: [Missing, DiscoveryModule] })",
					"export class DecidedModule {}"
				);

				expect(projectMessages("decided.module.ts", text)).toStrictEqual([]);
			});
		});
	});

	describe("with Oxlint, outside any TypeScript project", () => {
		it.each([
			["a module in providers", "{ providers: [DatabaseModule] }"],
			["a provider in imports", "{ imports: [UsersService] }"]
		])("reports %s of the file, without fixing it", (_, metadata) => {
			expect.assertions(2);

			const code = moduleFile(metadata);
			const result = lintWithOxlint("no-misplaced-module-metadata", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it("accepts classes of the file in the arrays that take them", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ imports: [DatabaseModule], controllers: [UsersController], providers: [UsersService] }"
			);

			expect(lintWithOxlint("no-misplaced-module-metadata", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
