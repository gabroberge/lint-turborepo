import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { declaresGuard } from "./declares-guard";

const COMMON_IMPORT = 'import { Controller, UseGuards, UseInterceptors } from "@nestjs/common";';

const ACCEPTED = new Set(["Auth", "Public"]);

/** Whether the decorators of a class written after `declaration` declare a guard. */
function guarded(decorators: string[], declaration = COMMON_IMPORT): boolean[] {
	const code = lines(declaration, ...decorators, "class UsersController {}");

	return visitCode<boolean>(code, "users.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			collect(declaresGuard(context.sourceCode, node.decorators, ACCEPTED));
		}
	}));
}

describe(declaresGuard, () => {
	describe("when a decorator is @UseGuards of @nestjs/common with a guard", () => {
		it.each([
			["a guard class", ["@UseGuards(AuthGuard)"]],
			["a guard instance", ["@UseGuards(new RolesGuard())"]],
			["several guards", ["@UseGuards(AuthGuard, RolesGuard)"]],
			["a spread of guards", ["@UseGuards(...guards)"]],
			["a guard, among other decorators", ["@Controller()", "@UseInterceptors(Logging)", "@UseGuards(AuthGuard)"]]
		])("returns true for %s", (_, decorators) => {
			expect.assertions(1);

			expect(guarded(decorators)).toStrictEqual([true]);
		});

		it.each([
			["an alias of the import", 'import { UseGuards as Guarded } from "@nestjs/common";', "@Guarded(AuthGuard)"],
			["a namespace import", 'import * as nest from "@nestjs/common";', "@nest.UseGuards(AuthGuard)"]
		])("follows %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(guarded([decorator], declaration)).toStrictEqual([true]);
		});
	});

	describe("when a decorator is written with an accepted name", () => {
		it.each([
			["a call", "@Public()"],
			["a call with arguments", '@Auth("admin")'],
			["a bare name", "@Public"],
			["a member of a namespace", "@auth.Public()"]
		])("returns true for %s", (_, decorator) => {
			expect.assertions(1);

			expect(guarded([decorator])).toStrictEqual([true]);
		});
	});

	describe("when no decorator declares a guard", () => {
		it.each([
			["no decorator", []],
			["@UseGuards without arguments", ["@UseGuards()"]],
			["a bare @UseGuards", ["@UseGuards"]],
			["other NestJS decorators", ["@Controller()", "@UseInterceptors(Logging)"]],
			["a decorator whose name is not accepted", ['@Roles("admin")']],
			["an accepted name a call returns", ["@Public()()"]]
		])("returns false for %s", (_, decorators) => {
			expect.assertions(1);

			expect(guarded(decorators)).toStrictEqual([false]);
		});

		it.each([
			["another package", 'import { UseGuards } from "./decorators";'],
			["a local function", "const UseGuards = () => () => undefined;"],
			["a type-only import", 'import type { UseGuards } from "@nestjs/common";']
		])("returns false for a UseGuards of %s", (_, declaration) => {
			expect.assertions(1);

			expect(guarded(["@UseGuards(AuthGuard)"], declaration)).toStrictEqual([false]);
		});
	});
});
