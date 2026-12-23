import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { moduleDefinitionOf } from "../../../module-metadata";
import { writtenDecorators } from "./written-decorators";

const IMPORTS = [
	'import { Controller, forwardRef, Global, Injectable, Module } from "@nestjs/common";',
	'import { Resolver } from "@nestjs/graphql";',
	'import { Injectable as Service } from "@angular/core";',
	'import { ImportedService } from "./imported.service";'
];

/** The names of the decorators of each entry of the `imports` of `AppModule`, declared after `declarations`. */
function decorators(imports: string, ...declarations: string[]): string[][] {
	const code = lines(...IMPORTS, ...declarations, `@Module({ imports: [${imports}] })`, "class AppModule {}");

	return visitCode<string[]>(code, "app.module.ts", (context, collect) => ({
		ClassDeclaration(node) {
			const definition = moduleDefinitionOf(context.sourceCode, node);
			if (node.id?.name !== "AppModule" || definition === null) {
				return;
			}

			for (const entry of definition.decorator.imports.entries) {
				const written = writtenDecorators(context.sourceCode, entry);

				collect(written.map((decorator) => `${decorator.package}:${decorator.name}`));
			}
		}
	}));
}

describe(writtenDecorators, () => {
	describe("an entry that names a class of the file", () => {
		it("gives the NestJS decorators of the class, in source order", () => {
			expect.assertions(1);

			const found = decorators("Listed", "@Injectable()", '@Controller("users")', "@Global()", "class Listed {}");

			expect(found).toStrictEqual([
				["@nestjs/common:Injectable", "@nestjs/common:Controller", "@nestjs/common:Global"]
			]);
		});

		it("gives a decorator with the package that exports it", () => {
			expect.assertions(1);

			expect(decorators("Listed", "@Resolver()", "class Listed {}")).toStrictEqual([
				["@nestjs/graphql:Resolver"]
			]);
		});

		it("gives the decorators of a class named behind forwardRef", () => {
			expect.assertions(1);

			expect(decorators("forwardRef(() => Listed)", "@Injectable()", "class Listed {}")).toStrictEqual([
				["@nestjs/common:Injectable"]
			]);
		});

		it("gives the decorators of each entry", () => {
			expect.assertions(1);

			const found = decorators(
				"First, Second",
				"@Injectable()",
				"class First {}",
				"@Module({})",
				"class Second {}"
			);

			expect(found).toStrictEqual([["@nestjs/common:Injectable"], ["@nestjs/common:Module"]]);
		});
	});

	describe("an entry whose class shows no NestJS decorator in the file", () => {
		it.each([
			["a class without a decorator", "Listed", ["class Listed {}"]],
			["a class under a decorator of another package", "Listed", ["@Service()", "class Listed {}"]],
			["an imported class", "ImportedService", []],
			["an imported class behind forwardRef", "forwardRef(() => ImportedService)", []],
			["a dynamic module call", "Listed.forRoot()", ["@Injectable()", "class Listed {}"]]
		])("gives none for %s", (_, imports, declarations) => {
			expect.assertions(1);

			expect(decorators(imports, ...declarations)).toStrictEqual([[]]);
		});
	});
});
