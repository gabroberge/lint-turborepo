import { applySuggestion, lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noResWithoutPassthroughRule } from "./no-res-without-passthrough";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-res-without-passthrough";

const ignoredReturn = { messageId: "ignoredReturn", ruleId: RULE_ID };
const ignoredReturnWithNext = { messageId: "ignoredReturnWithNext", ruleId: RULE_ID };

const COMMON_IMPORT = 'import { Controller, Get, Next, Res, Response } from "@nestjs/common";';
const RETURN_USERS = "return this.users.findAll();";

/** A `users` controller whose handler `findAll` has `parameters` and the statements `body`. */
function handler(parameters: string, ...body: string[]): string {
	return lines(
		COMMON_IMPORT,
		"",
		'@Controller("users")',
		"export class UsersController {",
		"\t@Get()",
		`\tfindAll(${parameters}) {`,
		...body.map((statement) => `\t\t${statement}`),
		"\t}",
		"}"
	);
}

/** `code` once the suggestion of its first report is applied. */
function suggested(code: string): string {
	const [message] = lint(code).messages;
	if (message === undefined) {
		throw new Error("nothing is reported");
	}

	return applySuggestion(code, message);
}

describe("no-res-without-passthrough", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noResWithoutPassthroughRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noResWithoutPassthroughRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers suggestions and no autofix", () => {
			expect.assertions(2);

			expect(noResWithoutPassthroughRule.meta?.hasSuggestions).toBe(true);
			expect(noResWithoutPassthroughRule.meta?.fixable).toBeUndefined();
		});
	});

	describe("when a handler that injects the response returns a value", () => {
		it("reports the returned value, without fixing it", () => {
			expect.assertions(2);

			const code = handler("@Res() res", 'res.setHeader("Cache-Control", "no-store");', "", RETURN_USERS);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...ignoredReturn,
					column: 10,
					endColumn: 30,
					line: 9,
					message:
						"`@Res()` without `passthrough` turns off Nest's response handling, so Nest ignores the value this handler returns. Use `@Res({ passthrough: true })` to have Nest send it, or send the response with `res`."
				}
			]);
			expect(result.output).toBe(code);
		});

		it("names @Response() and its parameter", () => {
			expect.assertions(1);

			const result = lint(handler("@Response() reply", RETURN_USERS));

			expect(result.messages).toMatchObject([
				{
					...ignoredReturn,
					message:
						"`@Response()` without `passthrough` turns off Nest's response handling, so Nest ignores the value this handler returns. Use `@Response({ passthrough: true })` to have Nest send it, or send the response with `reply`."
				}
			]);
		});

		it.each([
			["an empty options object", "@Res({}) res"],
			["passthrough set to false", "@Res({ passthrough: false }) res"],
			["@Next() beside it", "@Res() res, @Next() next"]
		])("reports a handler with %s", (_, parameters) => {
			expect.assertions(1);

			expect(lint(handler(parameters, RETURN_USERS)).messages).toMatchObject([ignoredReturn]);
		});

		it.each([
			["a promise", "return Promise.resolve([]);"],
			["a streamable file", "return new StreamableFile(buffer);"],
			["the response itself", "return res;"],
			["a call that takes the response", "return send(res);"]
		])("reports %s", (_, statement) => {
			expect.assertions(1);

			expect(lint(handler("@Res() res", statement)).messages).toMatchObject([ignoredReturn]);
		});

		it("reports a value returned from one branch only", () => {
			expect.assertions(1);

			const code = handler("@Res() res", "if (this.cached) {", "\treturn this.cached;", "}", "", "res.send([]);");

			expect(lint(code).messages).toMatchObject([{ ...ignoredReturn, line: 8 }]);
		});

		it("reports each returned value", () => {
			expect.assertions(1);

			const code = handler("@Res() res", "if (this.cached) {", "\treturn this.cached;", "}", "", RETURN_USERS);

			expect(lint(code).messages).toMatchObject([
				{ ...ignoredReturn, line: 8 },
				{ ...ignoredReturn, line: 11 }
			]);
		});
	});

	describe("when the suggestion is applied", () => {
		it.each([
			["adds the options", "@Res() res", "@Res({ passthrough: true }) res"],
			["adds the options to @Response()", "@Response() res", "@Response({ passthrough: true }) res"],
			["replaces false", "@Res({ passthrough: false }) res", "@Res({ passthrough: true }) res"],
			[
				"sets it on the response beside @Next()",
				"@Next() next, @Res() res",
				"@Next() next, @Res({ passthrough: true }) res"
			]
		])("%s", (_, parameters, expected) => {
			expect.assertions(1);

			expect(suggested(handler(parameters, RETURN_USERS))).toBe(handler(expected, RETURN_USERS));
		});

		it("is described with the decorator", () => {
			expect.assertions(1);

			expect(lint(handler("@Response() res", RETURN_USERS)).messages).toMatchObject([
				{ suggestions: [{ desc: "Use `@Response({ passthrough: true })`.", messageId: "enablePassthrough" }] }
			]);
		});
	});

	describe("when a handler that injects next alone returns a value", () => {
		it("reports the returned value with its own message", () => {
			expect.assertions(1);

			const result = lint(handler("@Next() next", RETURN_USERS));

			expect(result.messages).toMatchObject([
				{
					...ignoredReturnWithNext,
					message:
						"`@Next()` turns off Nest's response handling, so Nest ignores the value this handler returns. Send the response yourself, or pass the request on with `next`."
				}
			]);
		});

		it("offers no suggestion", () => {
			expect.assertions(1);

			const { messages } = lint(handler("@Next() next", RETURN_USERS));

			expect(messages.map((message) => message.suggestions)).toStrictEqual([undefined]);
		});
	});

	describe("when passthrough is on", () => {
		it.each([
			["@Res()", "@Res({ passthrough: true }) res"],
			["@Response()", "@Response({ passthrough: true }) res"],
			["@Res() beside @Next()", "@Next() next, @Res({ passthrough: true }) res"]
		])("does not report a value returned with %s", (_, parameters) => {
			expect.assertions(1);

			expect(lint(handler(parameters, RETURN_USERS)).messages).toStrictEqual([]);
		});
	});

	describe("when the options cannot be read", () => {
		it.each([
			["a variable", "@Res(options) res"],
			["a spread", "@Res({ ...options }) res"],
			["a variable as the value of passthrough", "@Res({ passthrough: enabled }) res"]
		])("does not report options given through %s", (_, parameters) => {
			expect.assertions(1);

			expect(lint(handler(parameters, RETURN_USERS)).messages).toStrictEqual([]);
		});
	});

	describe("when the handler returns no value for Nest to send", () => {
		it.each([
			["a bare return", ["if (this.cached) {", "\treturn;", "}", "", "res.send([]);"]],
			["no return", ["res.send([]);"]],
			["a returned call on the response", ["return res.sendFile(path);"]],
			["a returned chain of calls on the response", ["return res.status(200).json([]);"]],
			[
				"a value returned by a nested function",
				["const load = () => {", "\treturn [];", "};", "", "res.send(load());"]
			],
			["a nested arrow with an expression body", ["res.send(this.users.map((user) => user.name));"]]
		])("does not report %s", (_, body) => {
			expect.assertions(1);

			expect(lint(handler("@Res() res", ...body)).messages).toStrictEqual([]);
		});

		it("does not report next returned as a call", () => {
			expect.assertions(1);

			expect(lint(handler("@Next() next", "return next();")).messages).toStrictEqual([]);
		});
	});

	describe("when the method is not an HTTP handler that injects the response", () => {
		it.each([
			["a handler without the decorators", handler("@Body() body", RETURN_USERS)],
			[
				"a method without an HTTP method decorator",
				lines(
					COMMON_IMPORT,
					"",
					'@Controller("users")',
					"export class UsersController {",
					'\t@MessagePattern("users")',
					"\tfindAll(@Res() res) {",
					`\t\t${RETURN_USERS}`,
					"\t}",
					"}"
				)
			],
			[
				"a class that is not a controller",
				lines(
					COMMON_IMPORT,
					"",
					"@Resolver()",
					"export class UsersResolver {",
					"\t@Get()",
					"\tfindAll(@Res() res) {",
					`\t\t${RETURN_USERS}`,
					"\t}",
					"}"
				)
			],
			[
				"a same-named decorator of another package",
				lines(
					'import { Controller, Get } from "@nestjs/common";',
					'import { Res } from "routing";',
					"",
					'@Controller("users")',
					"export class UsersController {",
					"\t@Get()",
					"\tfindAll(@Res() res) {",
					`\t\t${RETURN_USERS}`,
					"\t}",
					"}"
				)
			]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["@Res()", handler("@Res() res", RETURN_USERS)],
			[
				"@Response()",
				handler("@Response() res", "if (this.cached) {", "\treturn this.cached;", "}", "", "res.send([]);")
			],
			["@Next()", handler("@Next() next", RETURN_USERS)]
		])("reports a value returned with %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-res-without-passthrough", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["passthrough set to true", handler("@Res({ passthrough: true }) res", RETURN_USERS)],
			["options given through a variable", handler("@Res(options) res", RETURN_USERS)],
			["a returned call on the response", handler("@Res() res", "return res.status(200).json([]);")],
			["next returned as a call", handler("@Next() next", "return next();")],
			["a bare return", handler("@Res() res", "res.send([]);", "", "return;")]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-res-without-passthrough", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
