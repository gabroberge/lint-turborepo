import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { Context, ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { ModuleDefinition } from "../model/module-definition";
import { extendMetadata } from "../policy/extend-metadata";
import { fullMetadata } from "../policy/full-metadata";
import { isCompleteList } from "../policy/is-complete-list";
import { unresolvedMetadata } from "../policy/unresolved-metadata";
import { metadataOf } from "../testing/metadata-of";
import { plainDefinition } from "../testing/plain-definition";
import { referenceTo } from "../testing/reference-to";
import { moduleDefinitionOf } from "./module-definition-of";

const IMPORTS = [
	'import { Module } from "@nestjs/common";',
	'import { ConnectionRegistry, DATABASE_OPTIONS } from "./imported";'
];

const registry = referenceTo("ConnectionRegistry");
const options = referenceTo("DATABASE_OPTIONS");

/** The definition of each class of `code`, reduced to the model, in the order the classes end. */
function definitions(...code: string[]): (ModuleDefinition | null)[] {
	return visitCode<ModuleDefinition | null>(lines(...code), "database.module.ts", (context, collect) => ({
		"ClassDeclaration:exit"(node) {
			collect(plain(context, node));
		}
	}));
}

/** The definition of `DatabaseModule`, declared with `decorator` around `members`. */
function moduleDefinition(decorator: string, ...members: string[]): ModuleDefinition | null | undefined {
	const [found] = definitions(...IMPORTS, decorator, "class DatabaseModule {", ...members, "}");

	return found;
}

function plain(context: Context, node: ESTree.Class): ModuleDefinition | null {
	const definition = moduleDefinitionOf(context.sourceCode, node);
	if (definition === null) {
		return null;
	}

	return plainDefinition(definition);
}

describe(moduleDefinitionOf, () => {
	describe("when the class is decorated with Module", () => {
		it("reads the metadata of the decorator", () => {
			expect.assertions(1);

			const found = moduleDefinition(
				"@Module({ providers: [ConnectionRegistry], exports: [ConnectionRegistry] })"
			);

			expect(found).toStrictEqual({
				decorator: metadataOf({ exports: [registry], providers: [registry] }),
				dynamic: [],
				dynamicResolved: true
			});
		});

		it("recognizes the decorator through an aliased import", () => {
			expect.assertions(1);

			const found = definitions(
				'import { Module as NestModule } from "@nestjs/common";',
				"@NestModule({})",
				"class DatabaseModule {}"
			);

			expect(found).toStrictEqual([{ decorator: metadataOf(), dynamic: [], dynamicResolved: true }]);
		});

		it.each([
			["a name", "@Module(metadata)"],
			["a call", "@Module(createMetadata())"],
			["an object with a spread", "@Module({ ...shared, providers: [ConnectionRegistry] })"],
			["no argument", "@Module()"]
		])("marks the four arrays unresolved for %s", (_, decorator) => {
			expect.assertions(1);

			expect(moduleDefinition(decorator)).toStrictEqual({
				decorator: unresolvedMetadata(),
				dynamic: [],
				dynamicResolved: true
			});
		});
	});

	describe("when a static method returns an object for the class", () => {
		it("gives the metadata of the decorator and of the returned object", () => {
			expect.assertions(1);

			const found = moduleDefinition(
				"@Module({ providers: [ConnectionRegistry] })",
				"static forRoot(options: DatabaseOptions): DynamicModule {",
				"\treturn {",
				"\t\tmodule: DatabaseModule,",
				"\t\tproviders: [{ provide: DATABASE_OPTIONS, useValue: options }],",
				"\t\texports: [ConnectionRegistry, DATABASE_OPTIONS]",
				"\t};",
				"}"
			);

			expect(found).toStrictEqual({
				decorator: metadataOf({ providers: [registry] }),
				dynamic: [
					metadataOf({
						exports: [registry, options],
						providers: [{ kind: "provider", token: options.token, use: "useValue" }]
					})
				],
				dynamicResolved: true
			});
		});

		it("gives one metadata per static method, in source order", () => {
			expect.assertions(1);

			const found = moduleDefinition(
				"@Module({})",
				"static forRoot() { return { module: DatabaseModule, providers: [ConnectionRegistry] }; }",
				"static forFeature = () => ({ module: DatabaseModule, exports: [DATABASE_OPTIONS] });"
			);

			expect(found?.dynamic).toStrictEqual([
				metadataOf({ providers: [registry] }),
				metadataOf({ exports: [options] })
			]);
		});

		it("extends the providers of the decorator with those of the returned object", () => {
			expect.assertions(1);

			const found = definitions(
				...IMPORTS,
				"@Module({ providers: [ConnectionRegistry] })",
				"class DatabaseModule {",
				"\tstatic forRoot(): DynamicModule {",
				"\t\treturn { module: DatabaseModule, providers: [DATABASE_OPTIONS], exports: [ConnectionRegistry] };",
				"\t}",
				"}"
			).flatMap((definition) => {
				if (definition === null) {
					return [];
				}

				return definition.dynamic.map((dynamic) => extendMetadata(definition.decorator, dynamic).providers);
			});

			expect(found).toStrictEqual([{ entries: [registry, options], resolved: true }]);
		});
	});

	describe("when a static method cannot be read", () => {
		it("marks the dynamic metadata unresolved and keeps the decorator", () => {
			expect.assertions(1);

			const found = moduleDefinition(
				"@Module({ exports: [DATABASE_OPTIONS] })",
				"static forRoot(options: DatabaseOptions): DynamicModule {",
				"\treturn buildModule(options);",
				"}"
			);

			expect(found).toStrictEqual({
				decorator: metadataOf({ exports: [options] }),
				dynamic: [],
				dynamicResolved: false
			});
		});

		it("keeps the metadata of the static methods that could be read", () => {
			expect.assertions(1);

			const found = moduleDefinition(
				"@Module({})",
				"static forRoot() { return { module: DatabaseModule, providers: [ConnectionRegistry] }; }",
				"static forRootAsync(): Promise<DynamicModule> { return buildModule(); }"
			);

			expect(found).toStrictEqual({
				decorator: metadataOf(),
				dynamic: [metadataOf({ providers: [registry] })],
				dynamicResolved: false
			});
		});

		it("leaves no list of the full metadata complete", () => {
			expect.assertions(1);

			const complete = definitions(
				...IMPORTS,
				"@Module({ providers: [ConnectionRegistry] })",
				"class DatabaseModule {",
				"\tstatic forRoot(): DynamicModule { return buildModule(); }",
				"}"
			).map((definition) => definition !== null && isCompleteList(fullMetadata(definition).providers));

			expect(complete).toStrictEqual([false]);
		});
	});

	describe("when the class extends another", () => {
		it("marks the dynamic metadata unresolved for the static methods it may inherit", () => {
			expect.assertions(1);

			const found = definitions(
				...IMPORTS,
				"@Module({ providers: [ConnectionRegistry] })",
				"class DatabaseModule extends ConfigurableModuleClass {}"
			);

			expect(found).toStrictEqual([
				{ decorator: metadataOf({ providers: [registry] }), dynamic: [], dynamicResolved: false }
			]);
		});
	});

	describe("when the class is not a NestJS module", () => {
		it.each<[string, string[]]>([
			["a class without a decorator", ["class DatabaseModule {}"]],
			[
				"another NestJS decorator",
				['import { Injectable } from "@nestjs/common";', "@Injectable()", "class A {}"]
			],
			["a Module of another package", ['import { Module } from "./decorators";', "@Module({})", "class A {}"]],
			["a Module nothing imports", ["@Module({})", "class A {}"]]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(definitions(...code)).toStrictEqual([null]);
		});
	});

	describe("the classes of one file", () => {
		it("reads each module on its own", () => {
			expect.assertions(1);

			const found = definitions(
				...IMPORTS,
				"@Module({ providers: [ConnectionRegistry] })",
				"class DatabaseModule {}",
				"@Module({ imports: [DatabaseModule] })",
				"class AppModule {}"
			);

			expect(found).toStrictEqual([
				{ decorator: metadataOf({ providers: [registry] }), dynamic: [], dynamicResolved: true },
				{
					decorator: metadataOf({
						imports: [
							{ kind: "reference", token: { kind: "declaration", name: "DatabaseModule", start: 159 } }
						]
					}),
					dynamic: [],
					dynamicResolved: true
				}
			]);
		});
	});
});
