import { lines } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noUnprovidedInjectableRule } from "./no-unprovided-injectable";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectFile } from "./testing/project-file";
import { projectMessages } from "./testing/project-messages";

const RULE_ID = "nestjs/no-unprovided-injectable";

const UNPROVIDED_SERVICE = lines(
	'import { Injectable } from "@nestjs/common";',
	"",
	"@Injectable()",
	"export class ReportsService {}"
);

/** An edit that writes `added` at the end of the file. */
function appending(...added: string[]): (saved: string) => string {
	return (saved) => lines(saved, ...added);
}

/** An edit that decorates the class `name` with `decorator` of `source`, in place of `@Injectable()`. */
function decoratedWith(decorator: string, source: string, name: string): (saved: string) => string {
	const edit = replacing(`@Injectable()\nexport class ${name} `, `@${decorator}()\nexport class ${name} `);

	return (saved) => lines(`import { ${decorator} } from "${source}";`, edit(saved));
}

/** An edit that adds a module whose `array` lists the class `name` of the file. */
function listedIn(array: string, name: string): (saved: string) => string {
	return (saved) =>
		lines(
			'import { Module } from "@nestjs/common";',
			saved,
			`@Module({ ${array}: [${name}] })`,
			"export class MisplacedModule {}"
		);
}

/** An edit that replaces `written`, which the saved text must hold, with `replacement`. */
function replacing(written: string, replacement: string): (saved: string) => string {
	return (saved) => {
		if (!saved.includes(written)) {
			throw new Error(`replacing: the file does not hold ${written}`);
		}

		return saved.replace(written, replacement);
	};
}

/** The messages for `reported.ts` of the fixture project, in source order. */
function reportedClasses(): string[] {
	return [
		unprovided("ReportsService"),
		unlisted("ReportsController"),
		unprovided("OrphanGuard"),
		unprovided("Helper"),
		unprovided("TestedService"),
		unprovided("ListedService")
	];
}

function unlisted(name: string): string {
	return `\`${name}\` is not listed in the \`controllers\` of any module, so its routes are not registered.`;
}

function unprovided(name: string): string {
	return `\`${name}\` is not provided by any module, so it cannot be injected. Add it to the \`providers\` of a module.`;
}

describe("no-unprovided-injectable", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noUnprovidedInjectableRule.defaultSeverity).toBe("error");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(noUnprovidedInjectableRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noUnprovidedInjectableRule.meta?.fixable).toBeUndefined();
			expect(noUnprovidedInjectableRule.meta?.hasSuggestions).toBeUndefined();
		});

		it("takes no option", () => {
			expect.assertions(1);

			expect(noUnprovidedInjectableRule.meta?.schema).toStrictEqual([]);
		});
	});

	describe("in the project of an application", { timeout: 60_000 }, () => {
		describe("a file of classes no module registers", () => {
			it("reports each class, a controller with a message of its own", () => {
				expect.assertions(1);

				expect(projectMessages("project", "src/reported.ts")).toStrictEqual(reportedClasses());
			});

			it("reports the name of the class, without fixing it", () => {
				expect.assertions(2);

				const file = projectFile("project", "src/reported.ts");
				const saved = readFileSync(file, "utf8");
				const result = lint(saved, file);

				expect(result.messages[0]).toMatchObject({
					column: 14,
					endColumn: 28,
					line: 5,
					message: unprovided("ReportsService"),
					messageId: "unprovided",
					ruleId: RULE_ID
				});
				expect(result.output).toBe(saved);
			});

			it("reports the same classes under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("project", "src/reported.ts")).toStrictEqual(reportedClasses());
			});
		});

		describe("a class that a module registers", () => {
			it.each([
				["a provider listed in providers", "ListedService"],
				["a controller listed in controllers", "ListedController"],
				["the provide token of a provider object with a factory", "EnvService"],
				["a class named with useClass", "ClassOnlyService"],
				["a class named with useExisting", "ExistingService"],
				["a provider listed through a constant array", "HeldService"],
				["a provider listed in the object a static method returns", "ArchiveService"],
				["a subclass listed in providers", "ListedHandler"]
			])("does not report %s", (_, name) => {
				expect.assertions(1);

				expect(projectMessages("project", "src/accepted.ts")).not.toContain(unprovided(name));
			});

			it("reports nothing in the file under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("project", "src/accepted.ts")).toStrictEqual([]);
			});
		});

		describe("a class under another decorator of a provider", () => {
			it.each([
				["Resolver", "@nestjs/graphql", "ReportsResolver"],
				["WebSocketGateway", "@nestjs/websockets", "EventsGateway"]
			])("does not report a class under @%s() that providers list", (decorator, source, name) => {
				expect.assertions(1);

				const edit = decoratedWith(decorator, source, name);

				expect(projectMessages("project", "src/accepted.ts", edit)).toStrictEqual([]);
			});

			it.each([
				["Resolver", "@nestjs/graphql"],
				["WebSocketGateway", "@nestjs/websockets"]
			])("reports a class under @%s() that no module provides", (decorator, source) => {
				expect.assertions(1);

				const edit = decoratedWith(decorator, source, "ReportsService");

				expect(projectMessages("project", "src/reported.ts", edit)).toStrictEqual(reportedClasses());
			});
		});

		describe("a class the rule does not check", () => {
			it("does not report an abstract class", () => {
				expect.assertions(1);

				expect(projectMessages("project", "src/accepted.ts")).not.toContain(unprovided("BaseRepository"));
			});

			it("reports the same class once it is not abstract", () => {
				expect.assertions(1);

				const edit = replacing("export abstract class BaseRepository", "export class BaseRepository");

				expect(projectMessages("project", "src/accepted.ts", edit)).toStrictEqual([
					unprovided("BaseRepository")
				]);
			});

			it("does not report the default export of a file", () => {
				expect.assertions(1);

				const edit = replacing("export class OrphanGuard", "export default class OrphanGuard");

				expect(projectMessages("project", "src/reported.ts", edit)).not.toContain(unprovided("OrphanGuard"));
			});

			it("reports nothing in a file whose classes are abstract or without a decorator", () => {
				expect.assertions(1);

				expect(projectMessages("project", "src/decided.ts")).toStrictEqual([]);
			});
		});

		describe("when application code hands the class over", () => {
			it.each([
				["a guard passed to @UseGuards() in its own file", "LocalGuard"],
				["a base class another class of its file extends", "BaseHandler"],
				["a class passed to a dynamic module", "WorkerService"]
			])("does not report %s", (_, name) => {
				expect.assertions(1);

				expect(projectMessages("project", "src/accepted.ts")).not.toContain(unprovided(name));
			});

			it.each([
				["the operand of new", "export const made = new ReportsService();"],
				["an alias", "export const Reports = ReportsService;"],
				["an element of an array", "export const services = [ReportsService];"],
				["a property value", "export const options = { service: ReportsService };"],
				["an export under another name", "export { ReportsService as Reports };"]
			])("does not report a class used as %s", (_, use) => {
				expect.assertions(1);

				expect(projectMessages("project", "src/reported.ts", appending(use))).toStrictEqual(
					reportedClasses().slice(1)
				);
			});

			it("reports a guard once nothing applies it", () => {
				expect.assertions(1);

				const edit = replacing("\t@UseGuards(LocalGuard)\n", "");

				expect(projectMessages("project", "src/accepted.ts", edit)).toStrictEqual([unprovided("LocalGuard")]);
			});

			it("reports a base class once nothing extends it", () => {
				expect.assertions(1);

				const edit = replacing("ListedHandler extends BaseHandler", "ListedHandler");

				expect(projectMessages("project", "src/accepted.ts", edit)).toStrictEqual([unprovided("BaseHandler")]);
			});
		});

		describe("when a module lists the class in an array that takes another kind, which no-misplaced-module-metadata reports", () => {
			it("does not report a provider listed in imports", () => {
				expect.assertions(1);

				const edit = listedIn("imports", "ReportsService");

				expect(projectMessages("project", "src/reported.ts", edit)).toStrictEqual(
					reportedClasses().filter((message) => message !== unprovided("ReportsService"))
				);
			});

			it("does not report a controller listed in providers", () => {
				expect.assertions(1);

				const edit = listedIn("providers", "ReportsController");

				expect(projectMessages("project", "src/reported.ts", edit)).toStrictEqual(
					reportedClasses().filter((message) => message !== unlisted("ReportsController"))
				);
			});
		});

		describe("when the code of the application names the class as a type only", () => {
			it("reports a class a constructor parameter of another file asks for", () => {
				expect.assertions(1);

				expect(projectMessages("project", "src/reported.ts")).toContain(unprovided("ReportsService"));
			});

			it("reports a class a type alias of its file names", () => {
				expect.assertions(1);

				const edit = appending("export type Listed = ListedService;");

				expect(projectMessages("project", "src/reported.ts", edit)).toStrictEqual(reportedClasses());
			});

			it("reports a class only a testing module provides", () => {
				expect.assertions(1);

				expect(projectMessages("project", "src/reported.ts")).toContain(unprovided("TestedService"));
			});

			it("reports a class that has the name of a provided class of another file", () => {
				expect.assertions(1);

				expect(projectMessages("project", "src/reported.ts")).toContain(unprovided("ListedService"));
			});
		});

		describe("when the class may be an enhancer that a type names", () => {
			it.each([
				["a guard", "SessionGuard"],
				["a pipe", "TrimPipe"],
				["an interceptor", "TimingInterceptor"],
				["an exception filter", "ErrorFilter"],
				["a middleware", "LoggerMiddleware"]
			])("does not report %s", (_, name) => {
				expect.assertions(1);

				expect(projectMessages("project", "src/enhancers.ts")).not.toContain(unprovided(name));
			});

			it("does not report a Passport strategy", () => {
				expect.assertions(1);

				const edit = replacing(
					"SessionGuard implements CanActivate",
					"SessionGuard extends PassportStrategy(Strategy)"
				);

				expect(projectMessages("project", "src/enhancers.ts", edit)).toStrictEqual([]);
			});

			it("does not report a class that implements an interface the program does not resolve", () => {
				expect.assertions(1);

				const edit = replacing("SessionGuard implements CanActivate", "SessionGuard implements Missing");

				expect(projectMessages("project", "src/enhancers.ts", edit)).toStrictEqual([]);
			});

			it("reports a class that implements an interface of the project with no enhancer in it", () => {
				expect.assertions(1);

				const implemented = replacing("SessionGuard implements CanActivate", "SessionGuard implements Session");
				const edit = (saved: string): string => lines(implemented(saved), "interface Session {}");

				expect(projectMessages("project", "src/enhancers.ts", edit)).toStrictEqual([
					unprovided("SessionGuard")
				]);
			});

			it("does not report a guard a type alias of its file names", () => {
				expect.assertions(1);

				const edit = appending("export type Guard = OrphanGuard;");

				expect(projectMessages("project", "src/reported.ts", edit)).not.toContain(unprovided("OrphanGuard"));
			});

			it("reports a guard nothing refers to", () => {
				expect.assertions(1);

				expect(projectMessages("project", "src/reported.ts")).toContain(unprovided("OrphanGuard"));
			});

			it("reports nothing in the file under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("project", "src/enhancers.ts")).toStrictEqual([]);
			});
		});

		describe("when a module of the project cannot be read", () => {
			it("reports the class nothing refers to, and not the one a type names", () => {
				expect.assertions(1);

				expect(projectMessages("incomplete", "src/services.ts")).toStrictEqual([unprovided("UnnamedService")]);
			});

			it("reports the same class under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("incomplete", "src/services.ts")).toStrictEqual([
					unprovided("UnnamedService")
				]);
			});
		});
	});

	describe("in a monorepo", { timeout: 60_000 }, () => {
		describe("a class of the project that holds the application", () => {
			it.each([
				["an unprovided class of the application", "apps/api/src/orphan.service.ts", "OrphanService"],
				[
					"an unprovided class that the entry point of its package does not export",
					"packages/billing/src/ledger.service.ts",
					"LedgerService"
				]
			])("reports %s", (_, path, name) => {
				expect.assertions(2);

				expect(projectMessages("monorepo", path)).toStrictEqual([unprovided(name)]);
				expect(oxlintProjectMessages("monorepo", path)).toStrictEqual([unprovided(name)]);
			});

			it.each([
				["a class of a package that the application provides", "packages/billing/src/invoice.service.ts"],
				[
					"an unprovided class that the entry point of its package exports",
					"packages/billing/src/tax.service.ts"
				]
			])("does not report %s", (_, path) => {
				expect.assertions(2);

				expect(projectMessages("monorepo", path)).toStrictEqual([]);
				expect(oxlintProjectMessages("monorepo", path)).toStrictEqual([]);
			});
		});

		describe("a class of a project that starts no application", () => {
			it.each([
				["a class the application of another project provides", "packages/audit/src/audit.service.ts"],
				["a class no entry point exports", "packages/audit/src/trail.service.ts"]
			])("does not report %s", (_, path) => {
				expect.assertions(2);

				expect(projectMessages("monorepo", path)).toStrictEqual([]);
				expect(oxlintProjectMessages("monorepo", path)).toStrictEqual([]);
			});
		});
	});

	describe("outside any TypeScript project", { timeout: 60_000 }, () => {
		it("reports nothing", () => {
			expect.assertions(1);

			expect(lint(UNPROVIDED_SERVICE).messages).toStrictEqual([]);
		});

		it("reports nothing under Oxlint", () => {
			expect.assertions(1);

			expect(lintWithOxlint("no-unprovided-injectable", UNPROVIDED_SERVICE).status).toBe(0);
		});
	});
});
