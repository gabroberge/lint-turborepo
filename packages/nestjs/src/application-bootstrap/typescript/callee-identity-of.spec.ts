import ts from "typescript";
import { describe, expect, it } from "vitest";

import { calleeText } from "../testing/callee-text";
import { typedFile } from "../testing/typed-file";
import { calleeIdentityOf } from "./callee-identity-of";

/** The identity of the callee of each call of `code`, as text, an outer call before those it holds. */
function callees(...code: string[]): string[] {
	const { reader, sourceFile } = typedFile(...code);
	const found: string[] = [];
	const visit = (node: ts.Node): void => {
		if (ts.isCallExpression(node)) {
			found.push(calleeText(calleeIdentityOf(reader, node.expression)));
		}

		ts.forEachChild(node, visit);
	};

	visit(sourceFile);

	return found;
}

describe(calleeIdentityOf, () => {
	describe("when nothing of the project declares the name", () => {
		it("gives a global for a name nothing declares", () => {
			expect.assertions(1);

			expect(callees('process.on("SIGTERM", stop);')).toStrictEqual(["process.on"]);
		});

		it("gives a global for a name only declaration files declare", () => {
			expect.assertions(1);

			expect(callees("(Promise as PromiseConstructor).resolve!(1);")).toStrictEqual(["Promise.resolve"]);
		});
	});

	describe("when the name is a value import", () => {
		it.each([
			["a named import", 'import { NestFactory } from "@nestjs/core";', "NestFactory.create(AppModule);"],
			[
				"an aliased import, under its exported name",
				'import { NestFactory as Factory } from "@nestjs/core";',
				"Factory.create(AppModule);"
			],
			[
				"a namespace import, whose first member is the name",
				'import * as core from "@nestjs/core";',
				"core.NestFactory.create(AppModule);"
			]
		])("gives the import for %s", (_, declaration, call) => {
			expect.assertions(1);

			expect(callees(declaration, call)).toStrictEqual(["@nestjs/core#NestFactory.create"]);
		});

		it("gives default for a default import", () => {
			expect.assertions(1);

			expect(callees('import Docs from "./docs";', "Docs.setup(app);")).toStrictEqual(["./docs#default.setup"]);
		});

		it("gives an import that does not resolve", () => {
			expect.assertions(1);

			const found = callees('import { SwaggerModule } from "@nestjs/swagger";', "SwaggerModule.setup(app);");

			expect(found).toStrictEqual(["@nestjs/swagger#SwaggerModule.setup"]);
		});
	});

	describe("when what is called cannot be named", () => {
		it.each([
			["a function the file declares", "function setup(): void {}", "setup();"],
			["a member of a local value", "const tools = { setup(): void {} };", "tools.setup();"],
			["a type-only import", 'import type { NestFactory } from "@nestjs/core";', "NestFactory.create();"],
			["a namespace import called itself", 'import * as tools from "./tools";', "tools();"],
			["a computed member", "", 'process["on"]();'],
			["the result of a call", "", "build().setup();"]
		])("gives unknown for %s", (_, declaration, call) => {
			expect.assertions(1);

			expect(callees(declaration, call).at(0)).toBe("?");
		});
	});
});
