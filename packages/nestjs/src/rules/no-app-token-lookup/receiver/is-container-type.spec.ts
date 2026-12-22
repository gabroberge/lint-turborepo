import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isContainerType } from "./is-container-type";

/** Whether the annotation of the variable `container` of `code` is a container type. */
function containerTypes(...code: string[]): boolean[] {
	return visitCode<boolean>(lines(...code), "main.ts", (context, collect) => ({
		VariableDeclarator(node) {
			const type = node.id.typeAnnotation?.typeAnnotation;
			if (type !== undefined) {
				collect(isContainerType(context.sourceCode, type));
			}
		}
	}));
}

describe(isContainerType, () => {
	describe("when the type is a container type of a NestJS package", () => {
		it.each([
			["ModuleRef", "@nestjs/core"],
			["INestApplication", "@nestjs/common"],
			["INestApplicationContext", "@nestjs/common"],
			["INestMicroservice", "@nestjs/common"],
			["NestExpressApplication", "@nestjs/platform-express"],
			["NestFastifyApplication", "@nestjs/platform-fastify"],
			["TestingModule", "@nestjs/testing"]
		])("returns true for %s", (name, source) => {
			expect.assertions(1);

			const found = containerTypes(`import type { ${name} } from "${source}";`, `let container: ${name};`);

			expect(found).toStrictEqual([true]);
		});
	});

	describe("when a container type is not written as a type-only named import", () => {
		it.each([
			["a value import", 'import { ModuleRef } from "@nestjs/core";', "let container: ModuleRef;"],
			[
				"an aliased import",
				'import { ModuleRef as Container } from "@nestjs/core";',
				"let container: Container;"
			],
			[
				"a member of a namespace import",
				'import * as core from "@nestjs/core";',
				"let container: core.ModuleRef;"
			],
			[
				"a type with type arguments",
				'import type { INestApplication } from "@nestjs/common";',
				"let container: INestApplication<Server>;"
			]
		])("returns true for %s", (_, declaration, usage) => {
			expect.assertions(1);

			expect(containerTypes(declaration, usage)).toStrictEqual([true]);
		});
	});

	describe("when the type is anything else", () => {
		it.each([
			[
				"the same name from another package",
				'import { ModuleRef } from "./container";',
				"let container: ModuleRef;"
			],
			["an interface of the file", "interface ModuleRef {}", "let container: ModuleRef;"],
			[
				"another type of a NestJS package",
				'import { Reflector } from "@nestjs/core";',
				"let container: Reflector;"
			],
			[
				"a union with a container type",
				'import { ModuleRef } from "@nestjs/core";',
				"let container: ModuleRef | undefined;"
			],
			["a keyword type", "", "let container: unknown;"]
		])("returns false for %s", (_, declaration, usage) => {
			expect.assertions(1);

			expect(containerTypes(declaration, usage)).toStrictEqual([false]);
		});
	});
});
