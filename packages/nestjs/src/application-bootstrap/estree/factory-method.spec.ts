import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { factoryMethod } from "./factory-method";

/** What `factoryMethod` gives for each call of `code` whose callee is a member. */
function methods(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "main.ts", (context, collect) => ({
		CallExpression(node) {
			if (node.callee.type === "MemberExpression") {
				collect(factoryMethod(context.sourceCode, node));
			}
		}
	}));
}

describe(factoryMethod, () => {
	describe("when NestFactory is bound to its import from @nestjs/core", () => {
		it.each(["create", "createMicroservice", "createApplicationContext"])("gives %s", (method) => {
			expect.assertions(1);

			const found = methods('import { NestFactory } from "@nestjs/core";', `NestFactory.${method}(AppModule);`);

			expect(found).toStrictEqual([method]);
		});

		it("gives the method called with type arguments", () => {
			expect.assertions(1);

			const found = methods(
				'import { NestFactory } from "@nestjs/core";',
				"NestFactory.create<NestExpressApplication>(AppModule);"
			);

			expect(found).toStrictEqual(["create"]);
		});

		it("follows an alias", () => {
			expect.assertions(1);

			const found = methods(
				'import { NestFactory as Factory } from "@nestjs/core";',
				"Factory.create(AppModule);"
			);

			expect(found).toStrictEqual(["create"]);
		});

		it("follows a namespace import", () => {
			expect.assertions(1);

			const found = methods('import * as core from "@nestjs/core";', "core.NestFactory.create(AppModule);");

			expect(found).toStrictEqual(["create"]);
		});
	});

	describe("when the call is anything else", () => {
		it.each([
			["a NestFactory of another package", 'import { NestFactory } from "./factory";'],
			["a NestFactory the file declares", "const NestFactory = { create(): void {} };"],
			["a type-only import", 'import type { NestFactory } from "@nestjs/core";'],
			["an undeclared NestFactory", ""]
		])("gives null for %s", (_, declaration) => {
			expect.assertions(1);

			expect(methods(declaration, "NestFactory.create(AppModule);")).toStrictEqual([null]);
		});

		it("gives null for a computed method", () => {
			expect.assertions(1);

			const found = methods('import { NestFactory } from "@nestjs/core";', 'NestFactory["create"](AppModule);');

			expect(found).toStrictEqual([null]);
		});
	});
});
