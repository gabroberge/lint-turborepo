import { lines, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { removeInject } from "./remove-inject";

const USERS_IMPORT = 'import { UsersService } from "./users.service";';

const probe: Rule = {
	create(context) {
		return {
			Decorator(node) {
				if (!context.sourceCode.getText(node).includes("UsersService")) {
					return;
				}

				context.report({
					fix: (fixer) => removeInject(fixer, context.sourceCode, node),
					message: "names UsersService",
					node
				});
			}
		};
	},
	meta: { fixable: "code" }
};

/** A facade whose constructor has `parameters`, after `declarations`. */
function facade(declarations: string[], ...parameters: string[]): string {
	return lines(
		...declarations,
		"",
		"export class UsersFacade {",
		"\tconstructor(",
		...parameters.map((parameter) => `\t\t${parameter}`),
		"\t) {}",
		"}"
	);
}

/** `code` once each decorator that names `UsersService` is removed. */
function removed(code: string): string {
	return lintAndFix(code, [singleRuleConfig("probe", "remove-inject", probe, "error")], "users.facade.ts").output;
}

describe(removeInject, () => {
	describe("when the decorator is the only use of its import", () => {
		it("removes the specifier beside others", () => {
			expect.assertions(1);

			const code = facade(
				['import { Inject, Injectable } from "@nestjs/common";', USERS_IMPORT],
				"@Inject(UsersService) private readonly users: UsersService"
			);

			expect(removed(code)).toBe(
				facade(
					['import { Injectable } from "@nestjs/common";', USERS_IMPORT],
					"private readonly users: UsersService"
				)
			);
		});

		it("removes a declaration that imports nothing else", () => {
			expect.assertions(1);

			const code = facade(
				['import { Inject } from "@nestjs/common";', USERS_IMPORT],
				"@Inject(UsersService) users: UsersService"
			);

			expect(removed(code)).toBe(facade([USERS_IMPORT], "users: UsersService"));
		});

		it("removes an aliased specifier", () => {
			expect.assertions(1);

			const code = facade(
				['import { Inject as Token, Injectable } from "@nestjs/common";', USERS_IMPORT],
				"@Token(UsersService) users: UsersService"
			);

			expect(removed(code)).toBe(
				facade(['import { Injectable } from "@nestjs/common";', USERS_IMPORT], "users: UsersService")
			);
		});
	});

	describe("when the import has another use", () => {
		it("keeps the import", () => {
			expect.assertions(1);

			const declarations = ['import { Inject } from "@nestjs/common";', USERS_IMPORT];
			const code = facade(
				declarations,
				"@Inject(UsersService) users: UsersService,",
				"@Inject(CLOCK) clock: Clock"
			);

			expect(removed(code)).toBe(facade(declarations, "users: UsersService,", "@Inject(CLOCK) clock: Clock"));
		});
	});

	describe("when the decorator is not bound to a named import", () => {
		it.each([
			["a namespace import", 'import * as nest from "@nestjs/common";', "@nest.Inject(UsersService)"],
			["a default import", 'import Inject from "./inject";', "@Inject(UsersService)"],
			["a local function", "const Inject = (token: unknown) => () => token;", "@Inject(UsersService)"]
		])("removes the decorator only, for %s", (_, declaration, decorator) => {
			expect.assertions(1);

			const code = facade([declaration, USERS_IMPORT], `${decorator} users: UsersService`);

			expect(removed(code)).toBe(facade([declaration, USERS_IMPORT], "users: UsersService"));
		});
	});

	describe("when the decorator is written on its own line", () => {
		it("removes the line", () => {
			expect.assertions(1);

			const declarations = ['import { Inject } from "@nestjs/common";', USERS_IMPORT];
			const code = facade(
				declarations,
				"@Inject(UsersService)",
				"private readonly users: UsersService,",
				"@Inject(CLOCK) clock: Clock"
			);

			expect(removed(code)).toBe(
				facade(declarations, "private readonly users: UsersService,", "@Inject(CLOCK) clock: Clock")
			);
		});
	});
});
