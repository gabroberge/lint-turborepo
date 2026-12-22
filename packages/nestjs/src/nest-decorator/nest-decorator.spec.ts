import { lines, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { nestDecorator } from "./nest-decorator";

interface Resolved {
	arguments: string[];
	name: string;
	package: string;
}

function injectable(...args: string[]): Resolved {
	return { arguments: args, name: "Injectable", package: "@nestjs/common" };
}

/** What each decorator of `code` resolves to, in source order, with the source text of its arguments. */
function resolved(...code: string[]): (Resolved | null)[] {
	const found: (Resolved | null)[] = [];
	const probe: Rule = {
		create(context) {
			// `lintAndFix` lints the code more than once: keep the last run only.
			found.length = 0;

			return {
				Decorator(node) {
					const decorator = nestDecorator(context.sourceCode, node);
					if (decorator === null) {
						found.push(null);

						return;
					}

					found.push({
						arguments: decorator.arguments.map((argument) => context.sourceCode.getText(argument)),
						name: decorator.name,
						package: decorator.package
					});
				}
			};
		}
	};

	lintAndFix(lines(...code), [singleRuleConfig("probe", "nest-decorator", probe, "error")], "users.service.ts");

	return found;
}

describe(nestDecorator, () => {
	describe("when the decorator is bound to a NestJS import", () => {
		it.each([
			["a named import", 'import { Injectable } from "@nestjs/common";', "@Injectable()"],
			["an aliased import", 'import { Injectable as Service } from "@nestjs/common";', "@Service()"],
			["a namespace import", 'import * as nest from "@nestjs/common";', "@nest.Injectable()"],
			["a parenthesized decorator", 'import { Injectable } from "@nestjs/common";', "@(Injectable())"]
		])("resolves %s to its package and exported name", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(resolved(declaration, decorator, "class UsersService {}")).toStrictEqual([injectable()]);
		});

		it("resolves a decorator of another NestJS package", () => {
			expect.assertions(1);

			const decorators = resolved(
				'import { Resolver } from "@nestjs/graphql";',
				"@Resolver()",
				"class UsersResolver {}"
			);

			expect(decorators).toStrictEqual([{ arguments: [], name: "Resolver", package: "@nestjs/graphql" }]);
		});

		it("returns the arguments of the call", () => {
			expect.assertions(1);

			const decorators = resolved(
				'import { Injectable, Scope } from "@nestjs/common";',
				"@Injectable({ scope: Scope.REQUEST }, extra)",
				"class UsersService {}"
			);

			expect(decorators).toStrictEqual([injectable("{ scope: Scope.REQUEST }", "extra")]);
		});

		it("resolves a member and a parameter decorator", () => {
			expect.assertions(1);

			const decorators = resolved(
				'import { Get, Param } from "@nestjs/common";',
				"class UsersController {",
				'\t@Get(":id")',
				'\tfindOne(@Param("id") id: string) {}',
				"}"
			);

			expect(decorators).toStrictEqual([
				{ arguments: ['":id"'], name: "Get", package: "@nestjs/common" },
				{ arguments: ['"id"'], name: "Param", package: "@nestjs/common" }
			]);
		});
	});

	describe("when the decorator is written without a call", () => {
		it.each([
			["a named import", 'import { Injectable } from "@nestjs/common";', "@Injectable"],
			["a namespace import", 'import * as nest from "@nestjs/common";', "@nest.Injectable"]
		])("resolves %s without arguments", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(resolved(declaration, decorator, "class UsersService {}")).toStrictEqual([injectable()]);
		});
	});

	describe("when a closer declaration shadows the import", () => {
		it("returns null inside the shadowing scope only", () => {
			expect.assertions(1);

			const decorators = resolved(
				'import { Injectable } from "@nestjs/common";',
				"function register(Injectable: () => ClassDecorator): void {",
				"\t@Injectable()",
				"\tclass LocalService {}",
				"}",
				"@Injectable()",
				"class UsersService {}"
			);

			expect(decorators).toStrictEqual([null, injectable()]);
		});
	});

	describe("when the import is type-only", () => {
		it.each([
			["a type-only declaration", 'import type { Injectable } from "@nestjs/common";', "@Injectable()"],
			["an inline type specifier", 'import { type Injectable } from "@nestjs/common";', "@Injectable()"],
			["a type-only namespace", 'import type * as nest from "@nestjs/common";', "@nest.Injectable()"]
		])("returns null for %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(resolved(declaration, decorator, "class UsersService {}")).toStrictEqual([null]);
		});
	});

	describe("when the decorator is not a NestJS export", () => {
		it.each([
			["an import of another package", 'import { Injectable } from "@angular/core";', "@Injectable()"],
			["a default import", 'import Injectable from "@nestjs/common";', "@Injectable()"],
			["a local factory", "const Injectable = () => () => undefined;", "@Injectable()"],
			["an undeclared name", "", "@Injectable()"],
			[
				"a decorator returned by a call",
				'import { createDecorator } from "@nestjs/common";',
				"@createDecorator()()"
			],
			["a computed namespace member", 'import * as nest from "@nestjs/common";', '@(nest["Injectable"])()']
		])("returns null for %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(resolved(declaration, decorator, "class UsersService {}")).toStrictEqual([null]);
		});
	});
});
