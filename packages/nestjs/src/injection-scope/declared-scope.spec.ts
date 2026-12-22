import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { declaredScope } from "./declared-scope";
import type { InjectionScope } from "./injection-scope";

const COMMON_IMPORT = 'import { Catch, Controller, Injectable, Scope } from "@nestjs/common";';

/** The declared scope of each class of `code`, in source order. */
function scopes(...code: string[]): (InjectionScope | null)[] {
	return visitCode<InjectionScope | null>(lines(...code), "users.service.ts", (context, collect) => ({
		ClassDeclaration(node) {
			collect(declaredScope(context.sourceCode, node));
		}
	}));
}

describe(declaredScope, () => {
	describe("when the class has @Injectable or @Controller of @nestjs/common", () => {
		it.each([
			["@Injectable({ scope: Scope.REQUEST })", "request"],
			["@Injectable({ scope: Scope.TRANSIENT })", "transient"],
			["@Injectable()", "default"],
			["@Injectable", "default"],
			["@Injectable(options)", "unknown"],
			["@Controller({ scope: Scope.REQUEST })", "request"],
			['@Controller({ path: "users", scope: Scope.REQUEST })', "request"],
			['@Controller("users")', "default"],
			["@Controller(options)", "unknown"]
		])("returns the scope of %s", (decorator, expected) => {
			expect.assertions(1);

			expect(scopes(COMMON_IMPORT, decorator, "class Users {}")).toStrictEqual([expected]);
		});

		it("reads the decorator among others", () => {
			expect.assertions(1);

			const found = scopes(
				COMMON_IMPORT,
				"@Catch()",
				"@Injectable({ scope: Scope.REQUEST })",
				"@UseGuards(AuthGuard)",
				"class Users {}"
			);

			expect(found).toStrictEqual(["request"]);
		});

		it("reads @Injectable rather than @Controller", () => {
			expect.assertions(1);

			const found = scopes(
				COMMON_IMPORT,
				"@Controller({ scope: Scope.TRANSIENT })",
				"@Injectable({ scope: Scope.REQUEST })",
				"class Users {}"
			);

			expect(found).toStrictEqual(["request"]);
		});

		it("follows an alias of the import", () => {
			expect.assertions(1);

			const found = scopes(
				'import { Injectable as Service, Scope } from "@nestjs/common";',
				"@Service({ scope: Scope.REQUEST })",
				"class Users {}"
			);

			expect(found).toStrictEqual(["request"]);
		});

		it("reads each class from its own decorator", () => {
			expect.assertions(1);

			const found = scopes(
				COMMON_IMPORT,
				"@Injectable({ scope: Scope.REQUEST })",
				"class Tenant {}",
				"@Injectable()",
				"class Pool {}"
			);

			expect(found).toStrictEqual(["request", "default"]);
		});
	});

	describe("when the class has neither decorator", () => {
		it.each([
			["no decorator", COMMON_IMPORT, ""],
			["another decorator of the package", COMMON_IMPORT, "@Catch({ scope: Scope.REQUEST })"],
			[
				"the same name from another package",
				'import { Injectable } from "@angular/core";',
				"@Injectable({ scope: Scope.REQUEST })"
			],
			[
				"a local function of the same name",
				"const Injectable = () => () => undefined;",
				"@Injectable({ scope: Scope.REQUEST })"
			]
		])("returns null for %s", (_, declaration, decorator) => {
			expect.assertions(1);

			expect(scopes(declaration, decorator, "class Users {}")).toStrictEqual([null]);
		});
	});
});
