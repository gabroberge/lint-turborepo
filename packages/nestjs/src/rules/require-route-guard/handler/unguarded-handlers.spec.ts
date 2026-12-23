import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { unguardedHandlers } from "./unguarded-handlers";

const ACCEPTED = new Set(["Public"]);

/** The names of the unguarded handlers of each class of a file whose class and methods are `body`. */
function unguarded(...body: string[]): string[][] {
	const code = lines('import { Controller, Delete, Get, Injectable, UseGuards } from "@nestjs/common";', ...body);

	return visitCode<string[]>(code, "users.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			const handlers = unguardedHandlers(context.sourceCode, node, ACCEPTED);

			collect(handlers.map((handler) => context.sourceCode.getText(handler.node.key)));
		}
	}));
}

describe(unguardedHandlers, () => {
	describe("a controller that declares no guard on its class", () => {
		it("gives the handlers that declare none either, in source order", () => {
			expect.assertions(1);

			const found = unguarded(
				"@Controller()",
				"class UsersController {",
				"	@Get()",
				"	findAll() {}",
				"	@Get(':id')",
				"	@UseGuards(AuthGuard)",
				"	findOne() {}",
				"	@Delete(':id')",
				"	@Public()",
				"	remove() {}",
				"	@Delete()",
				"	@UseGuards()",
				"	clear() {}",
				"	helper() {}",
				"}"
			);

			expect(found).toStrictEqual([["findAll", "clear"]]);
		});

		it("gives them for a controller that extends a class", () => {
			expect.assertions(1);

			const found = unguarded(
				"@Controller()",
				"class UsersController extends Base {",
				"	@Get()",
				"	findAll() {}",
				"}"
			);

			expect(found).toStrictEqual([["findAll"]]);
		});
	});

	describe("a class whose handlers are all decided", () => {
		it.each([
			["a controller with a guard on its class", ["@Controller()", "@UseGuards(AuthGuard)"]],
			["a controller with an accepted decorator on its class", ["@Controller()", "@Public()"]],
			["a class that is not a controller", ["@Injectable()"]]
		])("gives none for %s", (_, decorators) => {
			expect.assertions(1);

			const found = unguarded(...decorators, "class UsersController {", "	@Get()", "	findAll() {}", "}");

			expect(found).toStrictEqual([[]]);
		});
	});
});
