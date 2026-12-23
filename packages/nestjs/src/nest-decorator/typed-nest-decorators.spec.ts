import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../testing/typed-code";
import { typedNestDecorators } from "./typed-nest-decorators";

const source = typedCode(
	'import { Controller, Inject, Injectable as Service } from "@nestjs/common";',
	'import * as swagger from "@nestjs/swagger";',
	'import { Entity } from "typeorm";',
	"declare function Local(): ClassDecorator;",
	"@Service",
	"export class Bare {}",
	'@Controller("users")',
	'@swagger.ApiTags("users")',
	"export class UsersController {}",
	"@Entity()",
	"@Local()",
	"export class Other {}",
	"export class Plain {}",
	"export class Consumer {",
	'	constructor(@Inject("cache") cache: unknown) {}',
	"}"
);

/** The name, the package and the argument texts of each NestJS decorator of a node. */
function decorators(node: ts.Node): [string, string, string[]][] {
	return typedNestDecorators(ts, source.checker, node).map((decorator) => [
		decorator.name,
		decorator.package,
		decorator.arguments.map((argument) => argument.getText())
	]);
}

/** The first parameter of the constructor of the class `name`. */
function firstParameter(name: string): ts.Node {
	const declaration = source.declarationOf(name);
	if (!ts.isClassDeclaration(declaration)) {
		throw new Error(`${name} is not a class`);
	}

	const parameter = declaration.members.find((member) => ts.isConstructorDeclaration(member))?.parameters[0];
	if (parameter === undefined) {
		throw new Error(`${name} has no constructor parameter`);
	}

	return parameter;
}

describe(typedNestDecorators, () => {
	describe("when a decorator is imported from a NestJS package", () => {
		it("gives the exported name of a bare aliased decorator", () => {
			expect.assertions(1);

			expect(decorators(source.declarationOf("Bare"))).toStrictEqual([["Injectable", "@nestjs/common", []]]);
		});

		it("gives each decorator in order with its arguments", () => {
			expect.assertions(1);

			expect(decorators(source.declarationOf("UsersController"))).toStrictEqual([
				["Controller", "@nestjs/common", ['"users"']],
				["ApiTags", "@nestjs/swagger", ['"users"']]
			]);
		});

		it("reads the decorators of a parameter", () => {
			expect.assertions(1);

			expect(decorators(firstParameter("Consumer"))).toStrictEqual([["Inject", "@nestjs/common", ['"cache"']]]);
		});
	});

	describe("when no decorator is imported from a NestJS package", () => {
		it("leaves out decorators of other packages and of the file", () => {
			expect.assertions(1);

			expect(decorators(source.declarationOf("Other"))).toStrictEqual([]);
		});

		it("gives nothing for a class without decorators", () => {
			expect.assertions(1);

			expect(decorators(source.declarationOf("Plain"))).toStrictEqual([]);
		});
	});
});
