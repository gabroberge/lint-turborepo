import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { bootstrapsContainer } from "./bootstraps-container";

const CORE_IMPORT = 'import { NestFactory } from "@nestjs/core";';
const TESTING_IMPORT = 'import { Test } from "@nestjs/testing";';

/** Whether the call each `probe = …;` of `code` assigns bootstraps a container, in source order. */
function bootstraps(...code: string[]): boolean[] {
	return visitCode<boolean>(lines(...code), "main.ts", (context, collect) => ({
		AssignmentExpression(node) {
			if (node.left.type === "Identifier" && node.left.name === "probe" && node.right.type === "CallExpression") {
				collect(bootstrapsContainer(context.sourceCode, node.right));
			}
		}
	}));
}

describe(bootstrapsContainer, () => {
	describe("when the call is a factory method of NestFactory", () => {
		it.each([
			["create", "probe = NestFactory.create(AppModule);"],
			["createApplicationContext", "probe = NestFactory.createApplicationContext(AppModule);"],
			["createMicroservice", "probe = NestFactory.createMicroservice(AppModule, options);"],
			["create with a type argument", "probe = NestFactory.create<NestExpressApplication>(AppModule);"]
		])("returns true for %s", (_, call) => {
			expect.assertions(1);

			expect(bootstraps(CORE_IMPORT, call)).toStrictEqual([true]);
		});

		it.each([
			[
				"an alias",
				'import { NestFactory as Factory } from "@nestjs/core";',
				"probe = Factory.create(AppModule);"
			],
			[
				"a namespace import",
				'import * as core from "@nestjs/core";',
				"probe = core.NestFactory.create(AppModule);"
			]
		])("follows %s of NestFactory", (_, declaration, call) => {
			expect.assertions(1);

			expect(bootstraps(declaration, call)).toStrictEqual([true]);
		});
	});

	describe("when the call compiles a testing module", () => {
		it.each([
			["the builder", "probe = Test.createTestingModule({ imports: [AppModule] }).compile();"],
			[
				"a builder with overrides",
				"probe = Test.createTestingModule({}).overrideProvider(UsersService).useValue(users).compile();"
			]
		])("returns true for %s", (_, call) => {
			expect.assertions(1);

			expect(bootstraps(TESTING_IMPORT, call)).toStrictEqual([true]);
		});
	});

	describe("when the call does not bootstrap a container", () => {
		it.each([
			["another method of NestFactory", CORE_IMPORT, "probe = NestFactory.describe(AppModule);"],
			["a computed method of NestFactory", CORE_IMPORT, 'probe = NestFactory["create"](AppModule);'],
			[
				"a NestFactory of another module",
				'import { NestFactory } from "./factory";',
				"probe = NestFactory.create();"
			],
			["a local NestFactory", "const NestFactory = { create };", "probe = NestFactory.create(AppModule);"],
			["a function called by name", CORE_IMPORT, "probe = create(AppModule);"],
			["a testing module that is not compiled", TESTING_IMPORT, "probe = Test.createTestingModule({});"],
			[
				"a Test of another module",
				'import { Test } from "./testing";',
				"probe = Test.createTestingModule({}).compile();"
			],
			["a builder held in a variable", TESTING_IMPORT, "probe = builder.compile();"],
			["another compile", TESTING_IMPORT, "probe = Handlebars.compile(template);"]
		])("returns false for %s", (_, declaration, call) => {
			expect.assertions(1);

			expect(bootstraps(declaration, call)).toStrictEqual([false]);
		});
	});
});
