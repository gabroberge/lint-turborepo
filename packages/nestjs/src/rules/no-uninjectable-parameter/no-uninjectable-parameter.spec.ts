import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { packageRoot } from "../../testing/package-root";
import { noUninjectableParameterRule } from "./no-uninjectable-parameter";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectFile } from "./testing/project-file";
import { projectMessages } from "./testing/project-messages";

const RULE_ID = "nestjs/no-uninjectable-parameter";

/** The file of the fixture project that emits decorator metadata whose content the cases replace. */
const LINTED_FILE = "reported.facade.ts";

/** Imported names, then what the file declares itself. `./users.service` is a file of the fixture project. */
const PREAMBLE = [
	'import { Inject, Injectable, Optional } from "@nestjs/common";',
	'import type { UsersService as TypeOnlyService } from "./users.service";',
	'import { Repository, USERS, Users, UsersPort, UsersReader, UsersService } from "./users.service";',
	'import { Missing } from "./missing";',
	"interface LocalReader {}",
	"type LocalUsers = UsersService;",
	"type Wrapper<Wrapped> = Wrapped;",
	"type Either = UsersService | UsersPort;",
	"abstract class LocalPort {}",
	"class LocalService {}"
];

const PARAMETER_LINE = PREAMBLE.length + 3;

const NAME_TOKEN = "Name the token with `@Inject()`.";
const PASS_TOKEN = "Pass the token to `@Inject()`.";
const ALIAS = "is a type alias, and TypeScript does not emit the class behind an alias";
const INTERFACE = "is an interface and does not exist at runtime";

const ORPHAN_PROJECT = {
	"held.ts": "export {};",
	"orphan.ts": "export {};",
	"tsconfig.json": '{ "compilerOptions": { "types": [] }, "files": ["held.ts"] }'
};

/** An injectable `UsersFacade` with the members `body`. */
function facade(...body: string[]): string {
	return lines(...PREAMBLE, "@Injectable()", "export class UsersFacade {", ...body, "}");
}

function injectMessage(cause: string, remedy = PASS_TOKEN): string {
	return `${cause}, so \`@Inject()\` without a token has nothing to read. ${remedy}`;
}

function parameterMessage(cause: string, remedy = NAME_TOKEN): string {
	return `${cause}, so Nest has no injection token for this parameter. ${remedy}`;
}

/** The messages for `code` as the content of a file of the project that emits decorator metadata. */
function reported(code: string): string[] {
	return projectMessages("enabled", LINTED_FILE, code);
}

/** The messages for the `reported.facade.ts` of that project, in source order. */
function reportedFacade(): string[] {
	const useClass = "Use `UsersService` as the type, or pass the token to `@Inject()`.";

	return [
		injectMessage(`\`LocalUsers\` ${ALIAS}`, useClass),
		parameterMessage(`\`LocalReader\` ${INTERFACE}`),
		parameterMessage("`number` is not a class"),
		injectMessage(`\`LocalUsers\` ${ALIAS}`, useClass)
	];
}

function withParameter(parameter: string): string {
	return facade(`\tconstructor(${parameter}) {}`);
}

describe("no-uninjectable-parameter", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noUninjectableParameterRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noUninjectableParameterRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noUninjectableParameterRule.meta?.fixable).toBeUndefined();
			expect(noUninjectableParameterRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("in a project that enables emitDecoratorMetadata and experimentalDecorators", { timeout: 60_000 }, () => {
		describe("when a constructor parameter is typed by an interface", () => {
			it("reports the type, without fixing it", () => {
				expect.assertions(2);

				const code = withParameter("private readonly users: UsersReader");
				const result = lint(code, projectFile("enabled", LINTED_FILE));

				expect(result.messages).toMatchObject([
					{
						column: 38,
						endColumn: 49,
						line: PARAMETER_LINE,
						message: parameterMessage(`\`UsersReader\` ${INTERFACE}`),
						messageId: "uninjectableParameter",
						ruleId: RULE_ID
					}
				]);
				expect(result.output).toBe(code);
			});

			it.each([
				["imported from another file", "users: UsersReader", "UsersReader"],
				["declared in the file", "users: LocalReader", "LocalReader"],
				["under @Optional() alone", "@Optional() users: LocalReader", "LocalReader"]
			])("reports an interface %s", (_, parameter, name) => {
				expect.assertions(1);

				expect(reported(withParameter(parameter))).toStrictEqual([
					parameterMessage(`\`${name}\` ${INTERFACE}`)
				]);
			});
		});

		describe("when a constructor parameter is typed by a type alias", () => {
			it.each([
				["an alias of a class, imported", "Users"],
				["an alias of a class, declared in the file", "LocalUsers"]
			])("reports %s and names the class behind it", (_, name) => {
				expect.assertions(1);

				expect(reported(withParameter(`users: ${name}`))).toStrictEqual([
					parameterMessage(
						`\`${name}\` ${ALIAS}`,
						"Use `UsersService` as the type, or name the token with `@Inject()`."
					)
				]);
			});

			it.each([
				["a wrapper alias around a class", "Wrapper<UsersService>", "Wrapper"],
				["an alias of a union", "Either", "Either"]
			])("reports %s", (_, type, name) => {
				expect.assertions(1);

				expect(reported(withParameter(`users: ${type}`))).toStrictEqual([
					parameterMessage(`\`${name}\` ${ALIAS}`)
				]);
			});
		});

		describe("when the form of the annotation never emits a class", () => {
			it.each([
				["a union of classes", "UsersService | UsersPort"],
				["an intersection", "UsersService & LocalReader"],
				["an interface or null", "UsersReader | null"],
				["a primitive", "number"],
				["a string literal type", '"users"'],
				["a function type", "() => void"],
				["an object literal type", "{ id: string }"],
				["an array", "UsersService[]"],
				["a tuple", "[UsersService]"],
				["any", "any"],
				["unknown", "unknown"]
			])("reports %s", (_, type) => {
				expect.assertions(1);

				expect(reported(withParameter(`users: ${type}`))).toStrictEqual([
					parameterMessage(`\`${type}\` is not a class`)
				]);
			});

			it("reports each such parameter", () => {
				expect.assertions(1);

				const messages = reported(withParameter("retries: number, users: UsersService, name: string"));

				expect(messages).toStrictEqual([
					parameterMessage("`number` is not a class"),
					parameterMessage("`string` is not a class")
				]);
			});
		});

		describe("when a constructor parameter has no type", () => {
			it("reports the parameter", () => {
				expect.assertions(1);

				expect(
					lint(withParameter("users = fallback"), projectFile("enabled", LINTED_FILE)).messages
				).toMatchObject([
					{
						column: 14,
						endColumn: 30,
						line: PARAMETER_LINE,
						message: parameterMessage(
							"The type is missing",
							"Type it with a class, or name the token with `@Inject()`."
						)
					}
				]);
			});
		});

		describe("when @Inject() is written without a token", () => {
			it("reports a constructor parameter typed by an alias of a class", () => {
				expect.assertions(1);

				expect(reported(withParameter("@Inject() private readonly users: Users"))).toStrictEqual([
					injectMessage(
						`\`Users\` ${ALIAS}`,
						"Use `UsersService` as the type, or pass the token to `@Inject()`."
					)
				]);
			});

			it("reports a property typed by an interface", () => {
				expect.assertions(1);

				expect(reported(facade("\t@Inject()", "\tprivate readonly users!: UsersReader;"))).toStrictEqual([
					injectMessage(`\`UsersReader\` ${INTERFACE}`)
				]);
			});

			it("reports a property typed by a primitive, beside @Optional()", () => {
				expect.assertions(1);

				expect(reported(facade("\t@Optional() @Inject() retries!: number;"))).toStrictEqual([
					injectMessage("`number` is not a class")
				]);
			});
		});

		describe("when the name of the type is declared as a class", () => {
			it.each([
				["an imported class", "UsersService"],
				["an imported abstract class", "UsersPort"],
				["a generic class", "Repository<string>"],
				["a class of the file", "LocalService"],
				["an abstract class of the file", "LocalPort"],
				["a class or null", "UsersService | null"],
				["a class or undefined", "UsersService | undefined"]
			])("does not report %s", (_, type) => {
				expect.assertions(1);

				expect(reported(withParameter(`private readonly users: ${type}`))).toStrictEqual([]);
			});

			it("does not report a property under @Inject() without a token", () => {
				expect.assertions(1);

				expect(reported(facade("\t@Inject() users!: UsersService;"))).toStrictEqual([]);
			});
		});

		describe("when a decorator names the token", () => {
			it.each([
				["@Inject() with a token", "@Inject(USERS) users: UsersReader"],
				["@Inject() with a token beside @Optional()", "@Optional() @Inject(USERS) users: UsersReader"],
				["a decorator the plugin does not know", "@InjectRepository(User) users: UsersReader"]
			])("does not report a parameter under %s", (_, parameter) => {
				expect.assertions(1);

				expect(reported(withParameter(parameter))).toStrictEqual([]);
			});

			it("does not report a property under @Inject() with a token", () => {
				expect.assertions(1);

				expect(reported(facade("\t@Inject(USERS) users!: UsersReader;"))).toStrictEqual([]);
			});
		});

		describe("when the name of the type cannot be judged", () => {
			it.each([
				["a name of a module that cannot be resolved", "Missing"],
				["a name that is not declared", "Undeclared"],
				["a type-only import", "TypeOnlyService"]
			])("does not report %s", (_, type) => {
				expect.assertions(1);

				expect(reported(withParameter(`users: ${type}`))).toStrictEqual([]);
			});
		});

		describe("when Nest does not inject the site by its type", () => {
			it.each([
				["a property without a decorator", facade("\tusers!: UsersReader;")],
				["a property under @Optional() alone", facade("\t@Optional() users!: UsersReader;")],
				["a rest parameter", withParameter("...users: UsersReader[]")],
				["the parameter of a method", facade("\tfind(users: UsersReader): void {}")],
				[
					"the constructor of a class Nest does not manage",
					lines(...PREAMBLE, "export class UsersFacade {", "\tconstructor(users: UsersReader) {}", "}")
				]
			])("does not report %s", (_, code) => {
				expect.assertions(1);

				expect(reported(code)).toStrictEqual([]);
			});
		});

		describe("a file of the project, linted where it is", () => {
			it("reports each site whose type emits no class", () => {
				expect.assertions(1);

				expect(projectMessages("enabled", "reported.facade.ts")).toStrictEqual(reportedFacade());
			});

			it("accepts classes, named tokens and a nullable class", () => {
				expect.assertions(1);

				expect(projectMessages("enabled", "accepted.facade.ts")).toStrictEqual([]);
			});
		});

		describe("under Oxlint", () => {
			it("reports each site whose type emits no class", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("enabled", "reported.facade.ts").toSorted()).toStrictEqual(
					reportedFacade().toSorted()
				);
			});

			it("accepts classes, named tokens and a nullable class", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("enabled", "accepted.facade.ts")).toStrictEqual([]);
			});
		});
	});

	describe("in a project that sets emitDecoratorMetadata to false", { timeout: 60_000 }, () => {
		it("reports nothing in a file that the project emitting metadata is reported for", () => {
			expect.assertions(2);

			const text = readFileSync(projectFile("disabled", "users.facade.ts"), "utf8");

			expect(reported(text)).toHaveLength(2);
			expect(projectMessages("disabled", "users.facade.ts")).toStrictEqual([]);
		});

		it("reports nothing under Oxlint", () => {
			expect.assertions(1);

			expect(oxlintProjectMessages("disabled", "users.facade.ts")).toStrictEqual([]);
		});
	});

	describe("in a project that sets neither decorator option", { timeout: 60_000 }, () => {
		it("reports nothing in a file that the project emitting metadata is reported for", () => {
			expect.assertions(2);

			const text = readFileSync(projectFile("unset", "users.facade.ts"), "utf8");

			expect(reported(text)).toHaveLength(2);
			expect(projectMessages("unset", "users.facade.ts")).toStrictEqual([]);
		});

		it("reports nothing under Oxlint", () => {
			expect.assertions(1);

			expect(oxlintProjectMessages("unset", "users.facade.ts")).toStrictEqual([]);
		});
	});

	describe("when no project holds the file", { timeout: 60_000 }, () => {
		it("reports nothing for a file beside a tsconfig.json that leaves it out", () => {
			expect.assertions(1);

			const code = withParameter("users: LocalReader, retries: number");
			const messages = withTemporaryDirectory(
				join(packageRoot, "fixtures"),
				ORPHAN_PROJECT,
				(directory) => lint(code, join(directory, "orphan.ts")).messages
			);

			expect(messages).toStrictEqual([]);
		});

		it("reports nothing for text linted under a name that is not a path of a file", () => {
			expect.assertions(1);

			expect(lint(withParameter("users: LocalReader, retries: number")).messages).toStrictEqual([]);
		});

		it("reports nothing under Oxlint for a file without a tsconfig.json above it", () => {
			expect.assertions(1);

			const code = withParameter("users: LocalReader, retries: number");

			expect(lintWithOxlint("no-uninjectable-parameter", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
