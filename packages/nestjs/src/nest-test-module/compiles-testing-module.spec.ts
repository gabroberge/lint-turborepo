import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { compilesTestingModule } from "./compiles-testing-module";

const IMPORT = 'import { Test } from "@nestjs/testing";';

/** Whether the call each `probe = …;` of `code` assigns compiles a testing module, in source order. */
function compiles(...code: string[]): boolean[] {
	return visitCode<boolean>(lines(...code), "users.service.spec.ts", (context, collect) => ({
		AssignmentExpression(node) {
			if (node.left.type === "Identifier" && node.left.name === "probe" && node.right.type === "CallExpression") {
				collect(compilesTestingModule(context.sourceCode, node.right));
			}
		}
	}));
}

describe(compilesTestingModule, () => {
	describe("when the call compiles a builder of Test", () => {
		it.each([
			["the builder", ["probe = Test.createTestingModule({ imports: [AppModule] }).compile();"]],
			[
				"a builder with overrides",
				["probe = Test.createTestingModule({}).overrideProvider(UsersService).useValue(users).compile();"]
			],
			[
				"a builder held in a constant",
				["const builder = Test.createTestingModule({});", "probe = builder.compile();"]
			],
			[
				"a builder held in a constant, with overrides",
				[
					"const builder = Test.createTestingModule({});",
					"probe = builder.overrideProvider(UsersService).useValue(users).compile();"
				]
			]
		])("returns true for %s", (_, code) => {
			expect.assertions(1);

			expect(compiles(IMPORT, ...code)).toStrictEqual([true]);
		});

		it.each([
			[
				"an alias",
				'import { Test as NestTest } from "@nestjs/testing";',
				"probe = NestTest.createTestingModule({}).compile();"
			],
			[
				"a namespace import",
				'import * as testing from "@nestjs/testing";',
				"probe = testing.Test.createTestingModule({}).compile();"
			]
		])("follows %s of Test", (_, declaration, call) => {
			expect.assertions(1);

			expect(compiles(declaration, call)).toStrictEqual([true]);
		});
	});

	describe("when the call does not compile a builder of Test", () => {
		it.each([
			["a testing module that is not compiled", [IMPORT, "probe = Test.createTestingModule({});"]],
			[
				"a Test of another module",
				['import { Test } from "./testing";', "probe = Test.createTestingModule({}).compile();"]
			],
			[
				"a local Test",
				["const Test = { createTestingModule };", "probe = Test.createTestingModule({}).compile();"]
			],
			["a builder that is not declared", [IMPORT, "probe = builder.compile();"]],
			[
				"a builder held in a variable",
				[IMPORT, "let builder = Test.createTestingModule({});", "probe = builder.compile();"]
			],
			["a computed compile", [IMPORT, 'probe = Test.createTestingModule({})["compile"]();']],
			["a function named compile", [IMPORT, "probe = compile(Test.createTestingModule({}));"]],
			["another compile", [IMPORT, "probe = Handlebars.compile(template);"]]
		])("returns false for %s", (_, code) => {
			expect.assertions(1);

			expect(compiles(...code)).toStrictEqual([false]);
		});
	});
});
