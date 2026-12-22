import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { respondsOtherwise } from "./responds-otherwise";

interface Handler {
	declaration?: string;
	decorators?: string[];
	parameters?: string;
}

const COMMON_IMPORT =
	'import { Body, Get, Header, Next, Param, Redirect, Render, Res, Response, Sse } from "@nestjs/common";';

/** Whether the method with the decorators and the parameters given, written after `declaration`, answers otherwise. */
function answersOtherwise({ declaration = COMMON_IMPORT, decorators = [], parameters = "" }: Handler): boolean[] {
	const code = lines(declaration, "class UsersController {", ...decorators, `\tfind(${parameters}) {}`, "}");

	return visitCode<boolean>(code, "users.controller.ts", (context, collect) => ({
		MethodDefinition(node) {
			collect(respondsOtherwise(context.sourceCode, node));
		}
	}));
}

describe(respondsOtherwise, () => {
	describe("when a decorator of the handler shapes the response", () => {
		it.each([
			["@Redirect()", '@Redirect("/users")'],
			["@Redirect() without a target", "@Redirect()"],
			["@Render()", '@Render("users")'],
			["@Sse()", '@Sse("events")']
		])("returns true for %s", (_, decorator) => {
			expect.assertions(1);

			expect(answersOtherwise({ decorators: ["@Get()", decorator] })).toStrictEqual([true]);
		});

		it("follows an alias of the import", () => {
			expect.assertions(1);

			const declaration = 'import { Redirect as MovedTo } from "@nestjs/common";';

			expect(answersOtherwise({ declaration, decorators: ['@MovedTo("/users")'] })).toStrictEqual([true]);
		});
	});

	describe("when a parameter injects the response or next", () => {
		it.each([
			["@Res()", "@Res() res"],
			["@Response()", "@Response() res"],
			["@Res() with passthrough", "@Res({ passthrough: true }) res"],
			["@Next()", "@Next() next"],
			["@Res() after another parameter", '@Param("id") id, @Res() res']
		])("returns true for %s", (_, parameters) => {
			expect.assertions(1);

			expect(answersOtherwise({ decorators: ["@Get()"], parameters })).toStrictEqual([true]);
		});
	});

	describe("when the handler answers with what it returns", () => {
		it.each([
			["no decorator and no parameter", {}],
			["an HTTP method decorator alone", { decorators: ["@Get()"] }],
			["a response header", { decorators: ["@Get()", '@Header("x-kept", "1")'] }],
			["parameters that read the request", { parameters: '@Param("id") id, @Body() body' }],
			["a Redirect of another package", { declaration: "", decorators: ['@Redirect("/users")'] }],
			[
				"a Res of another package",
				{ declaration: 'import { Res } from "./decorators";', parameters: "@Res() res" }
			]
		])("returns false for %s", (_, handler) => {
			expect.assertions(1);

			expect(answersOtherwise(handler)).toStrictEqual([false]);
		});
	});
});
