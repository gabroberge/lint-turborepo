import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { moduleDefinitionOf } from "../../../module-metadata";
import { classNameNode } from "./class-name-node";

/** The source text of the class name of each entry of the `imports` of a module. */
function classNames(imports: string): string[] {
	const code = lines(
		'import { forwardRef, Module } from "@nestjs/common";',
		'import * as orders from "./orders";',
		"class UsersModule {}",
		`@Module({ imports: [${imports}] })`,
		"class AppModule {}"
	);

	return visitCode<string>(code, "app.module.ts", (context, collect) => ({
		ClassDeclaration(node) {
			const entries = moduleDefinitionOf(context.sourceCode, node)?.decorator.imports.entries ?? [];

			for (const entry of entries) {
				collect(context.sourceCode.getText(classNameNode(entry)));
			}
		}
	}));
}

describe(classNameNode, () => {
	describe("an entry written as a name", () => {
		it("gives the name", () => {
			expect.assertions(1);

			expect(classNames("UsersModule, orders.OrdersModule")).toStrictEqual([
				"UsersModule",
				"orders.OrdersModule"
			]);
		});
	});

	describe("a forward reference", () => {
		it("gives the name its function returns", () => {
			expect.assertions(1);

			expect(classNames("forwardRef(() => UsersModule)")).toStrictEqual(["UsersModule"]);
		});

		it("gives the name without its wrappers", () => {
			expect.assertions(1);

			expect(classNames("forwardRef(() => UsersModule as never)")).toStrictEqual(["UsersModule"]);
		});
	});

	describe("any other entry", () => {
		it("gives the entry", () => {
			expect.assertions(1);

			expect(classNames("UsersModule.forRoot()")).toStrictEqual(["UsersModule.forRoot()"]);
		});
	});
});
