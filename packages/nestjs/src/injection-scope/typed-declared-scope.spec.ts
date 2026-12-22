import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../testing/typed-code";
import type { InjectionScope } from "./injection-scope";
import { typedDeclaredScope } from "./typed-declared-scope";

const source = typedCode(
	'import { Controller, Injectable, Module, Scope } from "@nestjs/common";',
	"@Injectable()",
	"export class Singleton {}",
	"@Injectable({ scope: Scope.TRANSIENT })",
	"export class Transient {}",
	'@Controller({ path: "users", scope: Scope.REQUEST })',
	"export class RequestController {}",
	'@Controller({ path: "users", scope: Scope.REQUEST })',
	"@Injectable()",
	"export class Both {}",
	"@Module({})",
	"export class UsersModule {}",
	"export class Plain {}"
);

/** The scope the class `name` declares. */
function scope(name: string): InjectionScope | null {
	const declaration = source.declarationOf(name);
	if (!ts.isClassDeclaration(declaration)) {
		throw new Error(`${name} is not a class`);
	}

	return typedDeclaredScope(ts, source.checker, declaration);
}

describe(typedDeclaredScope, () => {
	describe("when the class is an injectable or a controller", () => {
		it.each([
			["the default scope of @Injectable()", "Singleton", "default"],
			["the scope of the options of @Injectable", "Transient", "transient"],
			["the scope of the options of @Controller", "RequestController", "request"]
		])("gives %s", (_, name, expected) => {
			expect.assertions(1);

			expect(scope(name)).toBe(expected);
		});

		it("reads @Injectable first when the class has both", () => {
			expect.assertions(1);

			expect(scope("Both")).toBe("default");
		});
	});

	describe("when the class is neither", () => {
		it.each([
			["a module", "UsersModule"],
			["a class without decorators", "Plain"]
		])("returns null for %s", (_, name) => {
			expect.assertions(1);

			expect(scope(name)).toBeNull();
		});
	});
});
