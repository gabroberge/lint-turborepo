import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { packageRoot } from "../../testing/package-root";
import { preferNoContentResponseRule } from "./prefer-no-content-response";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectFile } from "./testing/project-file";
import { projectMessages } from "./testing/project-messages";

const RULE_ID = "nestjs/prefer-no-content-response";

/** The file of the fixture project whose content the cases replace. */
const LINTED_FILE = "reported.controller.ts";

/** Imported names, then what the file declares itself. `./users.service` is a file of the fixture project. */
const PREAMBLE = [
	"import {",
	"\tAll, Controller, Delete, Get, Header, HttpCode, HttpStatus, Next, Param, Patch, Post, Put,",
	"\tRedirect, Render, Res, Response, Sse",
	'} from "@nestjs/common";',
	'import { MessagePattern } from "@nestjs/microservices";',
	'import type { Done, MaybeUser, User } from "./users.service";',
	'import { Missing } from "./missing";',
	"interface Stream<Item> {",
	"\tsubscribe(next: (item: Item) => void): void;",
	"}",
	"type Nothing = void;",
	"declare function erase(): Promise<void>;",
	"declare function load(): Promise<User>;"
];

/** A body that fits any declared return type. */
const REFUSAL = 'throw new Error("refused");';

const ORPHAN_PROJECT = {
	"held.ts": "export {};",
	"orphan.ts": "export {};",
	"tsconfig.json": '{ "compilerOptions": { "types": [] }, "files": ["held.ts"] }'
};

/** A `users` controller with the members `members`. */
function controller(...members: string[]): string {
	return lines(...PREAMBLE, '@Controller("users")', "export class UsersController {", ...members, "}");
}

/** A `users` controller whose only handler has the decorators and the signature given. */
function handler(decorators: string[], signature: string): string {
	return controller(...decorators.map((decorator) => `\t${decorator}`), `\t${signature}`);
}

function message(name: string, status: number): string {
	return `\`${name}\` returns no content but answers \`${status}\`. Declare the status: \`@HttpCode(HttpStatus.NO_CONTENT)\`.`;
}

/** The messages for `code` as the content of a file of the fixture project. */
function reported(code: string, statusDecorators?: string[]): string[] {
	if (statusDecorators === undefined) {
		return projectMessages(LINTED_FILE, code);
	}

	return projectMessages(LINTED_FILE, code, { statusDecorators });
}

/** The messages for the `reported.controller.ts` of the fixture project, in source order. */
function reportedController(): string[] {
	return [message("remove", 200), message("activate", 201), message("archive", 200), message("ping", 200)];
}

describe("prefer-no-content-response", () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(preferNoContentResponseRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(preferNoContentResponseRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(preferNoContentResponseRule.meta?.fixable).toBeUndefined();
			expect(preferNoContentResponseRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("in a TypeScript project", { timeout: 60_000 }, () => {
		describe("when a handler declares that it returns nothing", () => {
			it("reports the name of the handler, without fixing it", () => {
				expect.assertions(2);

				const code = handler(['@Delete(":id")'], 'async remove(@Param("id") id: string): Promise<void> {}');
				const result = lint(code, projectFile(LINTED_FILE));

				expect(result.messages).toMatchObject([
					{
						column: 8,
						endColumn: 14,
						line: PREAMBLE.length + 4,
						message: message("remove", 200),
						messageId: "noContent",
						ruleId: RULE_ID
					}
				]);
				expect(result.output).toBe(code);
			});

			it.each([
				["void", "remove(): void {}"],
				["undefined", "remove(): undefined {}"],
				["void or undefined", "remove(): void | undefined {}"],
				["a promise of void", "remove(): Promise<void> { return erase(); }"],
				["a promise of undefined", "async remove(): Promise<undefined> {}"],
				["an alias of void", "remove(): Nothing {}"],
				["an alias of a promise of void, imported", "remove(): Done { return erase(); }"],
				["a promise of an alias of void", "async remove(): Promise<Nothing> {}"]
			])("reports %s", (_, signature) => {
				expect.assertions(1);

				expect(reported(handler(["@Delete()"], signature))).toStrictEqual([message("remove", 200)]);
			});
		});

		describe("when the return type of a handler is inferred", () => {
			it.each([
				["an empty body", "activate() {}"],
				["a body that returns nothing", "activate() { void erase(); }"],
				["a bare return", "activate(skip: boolean) { if (skip) { return; } void erase(); }"],
				["an async body", "async activate() { await erase(); }"],
				["a returned promise of void", "activate() { return erase(); }"]
			])("reports %s", (_, signature) => {
				expect.assertions(1);

				expect(reported(handler(['@Post(":id/activate")'], signature))).toStrictEqual([
					message("activate", 201)
				]);
			});

			it.each([
				["a returned value", "find() { return 1; }"],
				["a returned promise of a value", "find() { return load(); }"],
				["an awaited value", "async find() { return await load(); }"]
			])("does not report %s", (_, signature) => {
				expect.assertions(1);

				expect(reported(handler(["@Get()"], signature))).toStrictEqual([]);
			});
		});

		describe("the default status the message gives", () => {
			it.each([
				["@Get()", 200],
				["@Delete()", 200],
				["@Put()", 200],
				["@Patch()", 200],
				["@Post()", 201],
				["@All()", 200]
			])("is that of %s", (decorator, status) => {
				expect.assertions(1);

				expect(reported(handler([decorator], "run(): void {}"))).toStrictEqual([message("run", status)]);
			});

			it.each([
				["@Post() then @Get()", ["@Post()", "@Get()"], 201],
				["@Get() then @Post()", ["@Get()", "@Post()"], 200]
			])("is that of the first decorator for %s, reported once", (_, decorators, status) => {
				expect.assertions(1);

				expect(reported(handler(decorators, "run(): void {}"))).toStrictEqual([message("run", status)]);
			});
		});

		describe("when the handler declares a status", () => {
			it.each([
				["204", "@HttpCode(HttpStatus.NO_CONTENT)"],
				["202", "@HttpCode(HttpStatus.ACCEPTED)"],
				["the default status", "@HttpCode(200)"]
			])("does not report @HttpCode() with %s", (_, decorator) => {
				expect.assertions(1);

				expect(reported(handler(["@Post()", decorator], "start(): void {}"))).toStrictEqual([]);
			});

			it("does not report a decorator that statusDecorators lists", () => {
				expect.assertions(1);

				const code = handler(["@Delete()", "@NoContent()"], "remove(): void {}");

				expect(reported(code, ["NoContent"])).toStrictEqual([]);
			});

			it("reports a decorator that statusDecorators does not list", () => {
				expect.assertions(1);

				const code = handler(["@Delete()", "@ApiNoContentResponse()"], "remove(): void {}");

				expect(reported(code, ["NoContent"])).toStrictEqual([message("remove", 200)]);
			});
		});

		describe("when the handler answers by another way than its return value", () => {
			it.each([
				["@Res()", [], "@Res() res: unknown"],
				["@Response()", [], "@Response() res: unknown"],
				["@Res() with passthrough", [], "@Res({ passthrough: true }) res: unknown"],
				["@Next()", [], "@Next() next: unknown"],
				["@Redirect()", ['@Redirect("/users")'], ""],
				["@Render()", ['@Render("users")'], ""],
				["@Sse()", ['@Sse("events")'], ""]
			])("does not report a handler with %s", (_, decorators, parameters) => {
				expect.assertions(1);

				const code = handler(['@Get("export")', ...decorators], `export(${parameters}): void {}`);

				expect(reported(code)).toStrictEqual([]);
			});
		});

		describe("when the return type can hold a value", () => {
			it.each([
				["a value or undefined", "User | undefined"],
				["an alias of a value or undefined", "MaybeUser"],
				["a promise of a value or undefined", "Promise<User | undefined>"],
				["a promise of a value or void", "Promise<User | void>"],
				["a promise of null", "Promise<null>"],
				["a stream of void", "Stream<void>"],
				["any", "any"],
				["unknown", "unknown"],
				["a promise of any", "Promise<any>"]
			])("does not report %s", (_, type) => {
				expect.assertions(1);

				expect(reported(handler(['@Get(":id")'], `find(): ${type} { ${REFUSAL} }`))).toStrictEqual([]);
			});
		});

		describe("when the handler never returns, or its type cannot be resolved", () => {
			it.each([
				["never", "never"],
				["a promise of never", "Promise<never>"],
				["a name of a module that cannot be resolved", "Missing"],
				["a promise of such a name", "Promise<Missing>"],
				["a name that is not declared", "Undeclared"]
			])("does not report %s", (_, type) => {
				expect.assertions(1);

				expect(reported(handler(["@Delete()"], `purge(): ${type} { ${REFUSAL} }`))).toStrictEqual([]);
			});
		});

		describe("when the method is not an HTTP handler of a controller", () => {
			it.each([
				["a method without an HTTP method decorator", controller("\thelper(): void {}")],
				["a message handler", controller('\t@MessagePattern("users.remove")', "\tremove(): void {}")],
				["a static method", controller("\t@Delete()", "\tstatic remove(): void {}")],
				[
					"a method of a class that is not a controller",
					lines(...PREAMBLE, "export class UsersResolver {", "\t@Delete()", "\tremove(): void {}", "}")
				]
			])("does not report %s", (_, code) => {
				expect.assertions(1);

				expect(reported(code)).toStrictEqual([]);
			});
		});

		describe("a file of the project, linted where it is", () => {
			it("reports each handler that returns nothing without a status", () => {
				expect.assertions(1);

				expect(projectMessages("reported.controller.ts")).toStrictEqual(reportedController());
			});

			it("accepts declared statuses, manual responses, redirects and types that hold a value", () => {
				expect.assertions(1);

				expect(projectMessages("accepted.controller.ts")).toStrictEqual([]);
			});
		});

		describe("under Oxlint", () => {
			it("reports each handler that returns nothing without a status", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("reported.controller.ts").toSorted()).toStrictEqual(
					reportedController().toSorted()
				);
			});

			it("accepts declared statuses, manual responses, redirects and types that hold a value", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("accepted.controller.ts")).toStrictEqual([]);
			});
		});
	});

	describe("when no project holds the file", { timeout: 60_000 }, () => {
		it("reports nothing for a file beside a tsconfig.json that leaves it out", () => {
			expect.assertions(1);

			const code = handler(["@Delete()"], "remove(): void {}");
			const messages = withTemporaryDirectory(
				join(packageRoot, "fixtures"),
				ORPHAN_PROJECT,
				(directory) => lint(code, join(directory, "orphan.ts")).messages
			);

			expect(messages).toStrictEqual([]);
		});

		it("reports nothing for text linted under a name that is not a path of a file", () => {
			expect.assertions(1);

			expect(lint(handler(["@Delete()"], "remove(): void {}")).messages).toStrictEqual([]);
		});

		it("reports nothing under Oxlint for a file without a tsconfig.json above it", () => {
			expect.assertions(1);

			const code = handler(["@Delete()"], "remove(): void {}");

			expect(lintWithOxlint("prefer-no-content-response", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
