import { applySuggestion, lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { requireInjectableDecoratorRule } from "./require-injectable-decorator";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectFile } from "./testing/project-file";
import { projectMessages } from "./testing/project-messages";

const RULE_ID = "nestjs/require-injectable-decorator";

const CONFIG_IMPORT = 'import { ConfigService } from "./config.service";';

const BY_MAIL_MODULE = "is provided by `MailModule`";

/** A file that declares the class `name` without a decorator, with a constructor that takes the configuration. */
function classFile(name: string, ...before: string[]): string {
	return lines(
		CONFIG_IMPORT,
		"",
		...before,
		`export class ${name} {`,
		"\tconstructor(public readonly config: ConfigService) {}",
		"}"
	);
}

function message(name: string, instantiation: string, decorator = "Injectable"): string {
	return `\`${name}\` ${instantiation} but has no decorator, so its constructor parameters are not injected and \`config\` is \`undefined\`. Add \`@${decorator}()\`.`;
}

/** The messages for `reported.ts` of the fixture project, in source order. */
function reportedClasses(): string[] {
	return [
		message("Mailer", BY_MAIL_MODULE),
		message("SmtpTransport", BY_MAIL_MODULE),
		message("PlainController", "is a controller of `MailModule`", "Controller"),
		message("MailGuard", "is applied with `@UseGuards()` on `InboxController`"),
		message("TrimPipe", "is applied with `@UsePipes()` on `InboxController`"),
		message("TimingInterceptor", "is applied with `@UseInterceptors()` on `InboxController`"),
		message("MailFilter", "is applied with `@UseFilters()` on `InboxController`"),
		message("Shared", "is provided by `ArchiveModule`")
	];
}

/** `code`, linted as the `reported.ts` of the fixture project, once the suggestion of its first report is applied. */
function suggested(code: string): string {
	const [first] = lint(code, projectFile("reported.ts")).messages;
	if (first === undefined) {
		throw new Error("nothing is reported");
	}

	return applySuggestion(code, first);
}

describe("require-injectable-decorator", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(requireInjectableDecoratorRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(requireInjectableDecoratorRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers suggestions and no autofix", () => {
			expect.assertions(2);

			expect(requireInjectableDecoratorRule.meta?.hasSuggestions).toBe(true);
			expect(requireInjectableDecoratorRule.meta?.fixable).toBeUndefined();
		});
	});

	describe("in a TypeScript project", { timeout: 60_000 }, () => {
		describe("when a module of another file provides a class without a decorator whose constructor has a parameter", () => {
			it("reports the name of the class, without fixing it", () => {
				expect.assertions(2);

				const code = classFile("Mailer");
				const result = lint(code, projectFile("reported.ts"));

				expect(result.messages).toMatchObject([
					{
						column: 14,
						endColumn: 20,
						line: 3,
						message: message("Mailer", BY_MAIL_MODULE),
						messageId: "undecorated",
						ruleId: RULE_ID,
						suggestions: [{ desc: "Add `@Injectable()`.", messageId: "addDecorator" }]
					}
				]);
				expect(result.output).toBe(code);
			});

			it("suggests the decorator and its import", () => {
				expect.assertions(1);

				expect(suggested(classFile("Mailer"))).toBe(
					lines(
						CONFIG_IMPORT,
						'import { Injectable } from "@nestjs/common";',
						"",
						"@Injectable()",
						"export class Mailer {",
						"\tconstructor(public readonly config: ConfigService) {}",
						"}"
					)
				);
			});

			it("names the parameter by its position once it is destructured", () => {
				expect.assertions(1);

				const code = lines("export class Mailer {", "\tconstructor({ host }: { host: string }) {}", "}");

				expect(projectMessages("reported.ts", code)).toStrictEqual([
					message("Mailer", BY_MAIL_MODULE).replace("`config`", "its first parameter")
				]);
			});
		});

		describe("when a module lists the class in controllers", () => {
			it("suggests @Controller()", () => {
				expect.assertions(1);

				expect(suggested(classFile("PlainController"))).toBe(
					lines(
						CONFIG_IMPORT,
						'import { Controller } from "@nestjs/common";',
						"",
						"@Controller()",
						"export class PlainController {",
						"\tconstructor(public readonly config: ConfigService) {}",
						"}"
					)
				);
			});
		});

		describe("a file of classes that modules, provider objects and enhancer decorators name", () => {
			it("reports each class with one place that has Nest instantiate it", () => {
				expect.assertions(1);

				expect(projectMessages("reported.ts")).toStrictEqual(reportedClasses());
			});
		});

		describe("when the class has a decorator or a decorated constructor parameter", () => {
			it.each([
				[
					"a class decorator",
					classFile("Mailer", 'import { Injectable } from "@nestjs/common";', "@Injectable()")
				],
				[
					"a decorator that is not one of Nest",
					classFile("Mailer", "declare const Sealed: ClassDecorator;", "@Sealed")
				],
				[
					"one parameter under @Inject()",
					lines(
						'import { Inject } from "@nestjs/common";',
						CONFIG_IMPORT,
						"export class Mailer {",
						"\tconstructor(@Inject(ConfigService) config: ConfigService, retries: number) {}",
						"}"
					)
				]
			])("does not report a provided class with %s", (_, code) => {
				expect.assertions(1);

				expect(projectMessages("reported.ts", code)).toStrictEqual([]);
			});
		});

		describe("when the constructor of the class takes nothing", () => {
			it.each([
				["a class without a constructor", lines("export class Mailer {", "\tsend(): void {}", "}")],
				["a constructor without parameters", lines("export class Mailer {", "\tconstructor() {}", "}")]
			])("does not report %s", (_, code) => {
				expect.assertions(1);

				expect(projectMessages("reported.ts", code)).toStrictEqual([]);
			});
		});

		describe("when the provided class extends another", () => {
			it.each([
				[
					"a subclass without its own constructor",
					lines(
						CONFIG_IMPORT,
						"class Base {",
						"\tconstructor(config: ConfigService) {}",
						"}",
						"export class Mailer extends Base {}"
					)
				],
				[
					"a subclass with its own constructor",
					lines(
						CONFIG_IMPORT,
						"class Base {",
						"\tconstructor(config: ConfigService) {}",
						"}",
						"export class Mailer extends Base {",
						"\tconstructor(config: ConfigService) {",
						"\t\tsuper(config);",
						"\t}",
						"}"
					)
				]
			])("does not report %s", (_, code) => {
				expect.assertions(1);

				expect(projectMessages("reported.ts", code)).toStrictEqual([]);
			});
		});

		describe("when nothing has Nest instantiate the class through its constructor", () => {
			it("does not report a provided subclass, classes behind useFactory, useValue and useExisting, an unlisted class, nor a guard passed as an instance", () => {
				expect.assertions(1);

				expect(projectMessages("accepted.ts")).toStrictEqual([]);
			});

			it("does not report a class that only shares its name with a provided class", () => {
				expect.assertions(1);

				expect(projectMessages("accepted.ts", classFile("Mailer"))).toStrictEqual([]);
			});

			it("does not report a class expression", () => {
				expect.assertions(1);

				const code = lines(
					CONFIG_IMPORT,
					"export const Mailer = class {",
					"\tconstructor(public readonly config: ConfigService) {}",
					"};"
				);

				expect(projectMessages("reported.ts", code)).toStrictEqual([]);
			});
		});

		describe("the files that name the classes", () => {
			it.each(["mail.module.ts", "archive.module.ts", "inbox.controller.ts", "decided.ts"])(
				"reports nothing in %s",
				(name) => {
					expect.assertions(1);

					expect(projectMessages(name)).toStrictEqual([]);
				}
			);
		});

		describe("under Oxlint", () => {
			it("reports each class with one place that has Nest instantiate it", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("reported.ts").toSorted()).toStrictEqual(reportedClasses().toSorted());
			});

			it("accepts the classes nothing has Nest instantiate", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("accepted.ts")).toStrictEqual([]);
			});
		});
	});

	describe("when no project holds the file", { timeout: 60_000 }, () => {
		it("reports nothing for text linted under a name that is not a path of a file", () => {
			expect.assertions(1);

			expect(lint(classFile("Mailer")).messages).toStrictEqual([]);
		});

		it("reports nothing under Oxlint for a file without a tsconfig.json above it", () => {
			expect.assertions(1);

			const code = classFile("Mailer");

			expect(lintWithOxlint("require-injectable-decorator", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
