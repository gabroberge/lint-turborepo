import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { declaresStatus } from "./declares-status";

const COMMON_IMPORT = 'import { Delete, Header, HttpCode, HttpStatus } from "@nestjs/common";';

const LISTED = new Set(["NoContent", "Accepted"]);

/** Whether the decorators of a method written after `declaration` declare a status. */
function declared(decorators: string[], declaration = COMMON_IMPORT): boolean[] {
	const code = lines(declaration, "class UsersController {", ...decorators, "\tremove() {}", "}");

	return visitCode<boolean>(code, "users.controller.ts", (context, collect) => ({
		MethodDefinition(node) {
			collect(declaresStatus(context.sourceCode, node.decorators, LISTED));
		}
	}));
}

describe(declaresStatus, () => {
	describe("when a decorator is @HttpCode of @nestjs/common", () => {
		it.each([
			["204", ["@HttpCode(HttpStatus.NO_CONTENT)"]],
			["202", ["@HttpCode(202)"]],
			["the default status", ["@HttpCode(200)"]],
			["a status held by a name", ["@HttpCode(status)"]],
			["a status, among other decorators", ["@Delete()", '@Header("x-kept", "1")', "@HttpCode(204)"]]
		])("returns true for %s", (_, decorators) => {
			expect.assertions(1);

			expect(declared(decorators)).toStrictEqual([true]);
		});

		it.each([
			["an alias of the import", 'import { HttpCode as Status } from "@nestjs/common";', "@Status(204)"],
			["a namespace import", 'import * as nest from "@nestjs/common";', "@nest.HttpCode(204)"]
		])("follows %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(declared([decorator], declaration)).toStrictEqual([true]);
		});
	});

	describe("when a decorator is written with a listed name", () => {
		it.each([
			["a call", "@NoContent()"],
			["a bare name", "@NoContent"],
			["a member of a namespace", "@responses.Accepted()"]
		])("returns true for %s", (_, decorator) => {
			expect.assertions(1);

			expect(declared(["@Delete()", decorator])).toStrictEqual([true]);
		});
	});

	describe("when no decorator declares a status", () => {
		it.each([
			["no decorator", [], COMMON_IMPORT],
			["an HTTP method decorator alone", ["@Delete()"], COMMON_IMPORT],
			["a decorator that is not listed", ["@Delete()", "@ApiNoContentResponse()"], COMMON_IMPORT],
			["an HttpCode that is not imported", ["@HttpCode(204)"], ""],
			["an HttpCode of another package", ["@HttpCode(204)"], 'import { HttpCode } from "./decorators";']
		])("returns false for %s", (_, decorators, declaration) => {
			expect.assertions(1);

			expect(declared(decorators, declaration)).toStrictEqual([false]);
		});
	});
});
