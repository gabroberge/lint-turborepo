import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { InjectionSummary } from "../testing/injection-summary";
import { injectionSummary } from "../testing/injection-summary";
import { responseInjections } from "./response-injections";

const COMMON_IMPORT = 'import { Body, Next, Res, Response } from "@nestjs/common";';

/** The response injections of a method with the parameters `parameters`, after `declaration`. */
function injections(parameters: string, declaration = COMMON_IMPORT): InjectionSummary[] {
	const code = lines(declaration, "class UsersController {", `\tfindAll(${parameters}) {}`, "}");

	return visitCode<InjectionSummary>(code, "users.controller.ts", (context, collect) => ({
		MethodDefinition(node) {
			for (const injection of responseInjections(context.sourceCode, node)) {
				collect(injectionSummary(context.sourceCode, injection));
			}
		}
	}));
}

describe(responseInjections, () => {
	describe("when a parameter injects the response", () => {
		it.each([
			["Res", "@Res() res"],
			["Response", "@Response() res"]
		])("returns @%s() with its passthrough off", (decorator, parameters) => {
			expect.assertions(1);

			expect(injections(parameters)).toStrictEqual([
				{ call: `${decorator}()`, decorator, parameter: "res", passthrough: "off" }
			]);
		});

		it("reads the passthrough of the options", () => {
			expect.assertions(1);

			expect(injections("@Res({ passthrough: true }) res")).toStrictEqual([
				{ call: "Res({ passthrough: true })", decorator: "Res", parameter: "res", passthrough: "on" }
			]);
		});

		it("names the decorator by its exported name under an alias", () => {
			expect.assertions(1);

			const found = injections("@Reply(options) reply", 'import { Res as Reply } from "@nestjs/common";');

			expect(found).toStrictEqual([
				{ call: "Reply(options)", decorator: "Res", parameter: "reply", passthrough: "unknown" }
			]);
		});

		it("returns no name for a destructured parameter", () => {
			expect.assertions(1);

			expect(injections("@Res() { send }")).toStrictEqual([
				{ call: "Res()", decorator: "Res", parameter: null, passthrough: "off" }
			]);
		});
	});

	describe("when a parameter injects next", () => {
		it("returns it with its passthrough off, whatever its arguments", () => {
			expect.assertions(1);

			expect(injections("@Next({ passthrough: true }) next")).toStrictEqual([
				{ call: "Next({ passthrough: true })", decorator: "Next", parameter: "next", passthrough: "off" }
			]);
		});
	});

	describe("when several parameters are decorated", () => {
		it("returns one entry per injection, in source order", () => {
			expect.assertions(1);

			const found = injections("@Next() next, @Body() body, @Res() res");

			expect(found.map((injection) => injection.decorator)).toStrictEqual(["Next", "Res"]);
		});
	});

	describe("when no parameter injects the response or next", () => {
		it.each([
			["no decorator", "res", COMMON_IMPORT],
			["another decorator of the package", "@Body() body", COMMON_IMPORT],
			["a decorator without its call", "@Res res", COMMON_IMPORT],
			["a same-named decorator of another package", "@Res() res", 'import { Res } from "routing";'],
			["a same-named local decorator", "@Res() res", "const Res = () => () => undefined;"]
		])("returns nothing for %s", (_, parameters, declaration) => {
			expect.assertions(1);

			expect(injections(parameters, declaration)).toStrictEqual([]);
		});
	});
});
