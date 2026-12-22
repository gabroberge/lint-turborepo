import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { ParamSummary } from "../testing/param-summary";
import { paramSummary } from "../testing/param-summary";
import { namedParams } from "./named-params";

const COMMON_IMPORT = 'import { Body, Param, ParseIntPipe } from "@nestjs/common";';

/** The named params of a method with the parameters `parameters`, after `declaration`. */
function params(parameters: string, declaration = COMMON_IMPORT): ParamSummary[] {
	const code = lines(declaration, 'const ID = "id";', "class UsersController {", `\tfind(${parameters}) {}`, "}");

	return visitCode<ParamSummary>(code, "users.controller.ts", (context, collect) => ({
		MethodDefinition(node) {
			for (const param of namedParams(context.sourceCode, node)) {
				collect(paramSummary(context.sourceCode, param));
			}
		}
	}));
}

describe(namedParams, () => {
	describe("when @Param has a name", () => {
		it("returns the name and its argument", () => {
			expect.assertions(1);

			expect(params('@Param("id") id: string')).toStrictEqual([{ name: "id", node: '"id"' }]);
		});

		it("returns one entry per decorated parameter", () => {
			expect.assertions(1);

			expect(
				params('@Param("orgId") orgId: string, @Body() body: unknown, @Param("id") id: string')
			).toStrictEqual([
				{ name: "orgId", node: '"orgId"' },
				{ name: "id", node: '"id"' }
			]);
		});

		it.each([
			["before a pipe", '@Param("id", ParseIntPipe) id: number', '"id"'],
			["in a template literal", "@Param(`id`) id: string", "`id`"],
			["in a constant of the file", "@Param(ID) id: string", "ID"]
		])("reads a name %s", (_, parameters, node) => {
			expect.assertions(1);

			expect(params(parameters)).toStrictEqual([{ name: "id", node }]);
		});
	});

	describe("when @Param has no name to read", () => {
		it.each([
			["no argument", "@Param() params: object"],
			["no call", "@Param params: object"],
			["an empty name", '@Param("") params: object'],
			["a pipe alone", "@Param(ParseIntPipe) params: object"],
			["an undeclared name", "@Param(NAME) id: string"],
			["a spread argument", "@Param(...names) id: string"]
		])("returns nothing for %s", (_, parameters) => {
			expect.assertions(1);

			expect(params(parameters)).toStrictEqual([]);
		});
	});

	describe("when the parameter has no @Param of @nestjs/common", () => {
		it.each([
			["no decorator", "id: string", COMMON_IMPORT],
			["another decorator", '@Body("id") id: string', COMMON_IMPORT],
			["a bare undeclared decorator", "@decorator id: string", COMMON_IMPORT],
			["a same-named local decorator", '@Param("id") id: string', "const Param = () => () => undefined;"],
			["a same-named decorator of another package", '@Param("id") id: string', 'import { Param } from "routing";']
		])("returns nothing for %s", (_, parameters, declaration) => {
			expect.assertions(1);

			expect(params(parameters, declaration)).toStrictEqual([]);
		});
	});
});
