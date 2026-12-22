import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { TokenSource } from "./token-source";
import { tokenSource } from "./token-source";

const COMMON_IMPORT = 'import { Body, Inject, Optional } from "@nestjs/common";';

/** The token source of the property `users` written under `decorators`, after `declaration`. */
function source(declaration: string, ...decorators: string[]): TokenSource[] {
	const code = lines(declaration, "class UsersFacade {", ...decorators, "\tusers!: UsersService;", "}");

	return visitCode<TokenSource>(code, "users.facade.ts", (context, collect) => ({
		PropertyDefinition(node) {
			collect(tokenSource(context.sourceCode, node.decorators));
		}
	}));
}

describe(tokenSource, () => {
	describe("when no decorator names the token", () => {
		it.each([
			["no decorator", []],
			["@Optional()", ["@Optional()"]]
		])("returns type for %s", (_, decorators) => {
			expect.assertions(1);

			expect(source(COMMON_IMPORT, ...decorators)).toStrictEqual(["type"]);
		});

		it.each([
			["alone", ["@Inject()"]],
			["before @Optional()", ["@Inject()", "@Optional()"]],
			["after @Optional()", ["@Optional()", "@Inject()"]]
		])("returns inject-type for @Inject() %s", (_, decorators) => {
			expect.assertions(1);

			expect(source(COMMON_IMPORT, ...decorators)).toStrictEqual(["inject-type"]);
		});
	});

	describe("when a decorator names the token", () => {
		it.each([
			["@Inject with a token", ["@Inject(USERS)"]],
			["@Inject with undefined", ["@Inject(undefined)"]],
			["@Inject with a token beside a bare @Inject()", ["@Inject()", "@Inject(USERS)"]],
			["another decorator of @nestjs/common", ["@Body()"]],
			["an undeclared decorator", ["@InjectRepository(User)"]],
			["an undeclared decorator beside a bare @Inject()", ["@Inject()", "@Custom()"]]
		])("returns decorator for %s", (_, decorators) => {
			expect.assertions(1);

			expect(source(COMMON_IMPORT, ...decorators)).toStrictEqual(["decorator"]);
		});

		it.each([
			["another NestJS package", 'import { Inject } from "@nestjs/microservices";', "@Inject()"],
			["another package", 'import { Optional } from "@angular/core";', "@Optional()"],
			["a local function", "const Optional = () => () => undefined;", "@Optional()"]
		])("returns decorator for a same-named decorator of %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(source(declaration, decorator)).toStrictEqual(["decorator"]);
		});
	});
});
