import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { commonDecorator } from "./common-decorator";

/** The source text of the arguments of the `Controller` decorator of each class of `code`, `null` without one. */
function controllerArguments(...code: string[]): (string[] | null)[] {
	return visitCode<string[] | null>(lines(...code), "users.controller.ts", (context, collect) => ({
		ClassDeclaration(node) {
			const decorator = commonDecorator(context.sourceCode, node.decorators, "Controller");
			if (decorator === null) {
				collect(null);

				return;
			}

			collect(decorator.arguments.map((argument) => context.sourceCode.getText(argument)));
		}
	}));
}

describe(commonDecorator, () => {
	describe("when a decorator is the named export of @nestjs/common", () => {
		it("returns it among other decorators", () => {
			expect.assertions(1);

			const found = controllerArguments(
				'import { Controller, UseGuards } from "@nestjs/common";',
				"@UseGuards(AuthGuard)",
				'@Controller("users")',
				"class UsersController {}"
			);

			expect(found).toStrictEqual([['"users"']]);
		});

		it("returns the first of several", () => {
			expect.assertions(1);

			const found = controllerArguments(
				'import { Controller } from "@nestjs/common";',
				'@Controller("users")',
				'@Controller("teams")',
				"class UsersController {}"
			);

			expect(found).toStrictEqual([['"users"']]);
		});

		it("follows an alias of the import", () => {
			expect.assertions(1);

			const found = controllerArguments(
				'import { Controller as Route } from "@nestjs/common";',
				"@Route()",
				"class UsersController {}"
			);

			expect(found).toStrictEqual([[]]);
		});
	});

	describe("when no decorator is the named export of @nestjs/common", () => {
		it.each([
			["another export of the package", 'import { Injectable } from "@nestjs/common";', "@Injectable()"],
			[
				"the same name from another package",
				'import { Controller } from "@nestjs/microservices";',
				"@Controller()"
			],
			["a local function of the same name", "const Controller = () => () => undefined;", "@Controller()"],
			["no decorator", "", ""]
		])("returns null for %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(controllerArguments(declaration, decorator, "class UsersController {}")).toStrictEqual([null]);
		});
	});
});
