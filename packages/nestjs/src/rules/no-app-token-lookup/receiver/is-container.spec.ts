import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isContainer } from "./is-container";

const IMPORTS = [
	'import type { INestApplication } from "@nestjs/common";',
	'import { ModuleRef, NestFactory } from "@nestjs/core";',
	'import { Test } from "@nestjs/testing";'
];

/** Whether the right-hand side of each `probe = …;` of `code`, after the imports, is a container, in source order. */
function containers(...code: string[]): boolean[] {
	return visitCode<boolean>(lines(...IMPORTS, ...code), "main.ts", (context, collect) => ({
		AssignmentExpression(node) {
			if (node.left.type === "Identifier" && node.left.name === "probe") {
				collect(isContainer(context.sourceCode, node.right));
			}
		}
	}));
}

/** The same, for the expression `read` in a method of a class that declares `member`. */
function containersInMethod(member: string, read: string): boolean[] {
	return containers("class UsersService {", member, "\tfind() {", `\t\tprobe = ${read};`, "\t}", "}");
}

describe(isContainer, () => {
	describe("when the expression is annotated with a container type", () => {
		it.each([
			["a constant", ["const app: INestApplication = start();", "probe = app;"]],
			["a variable assigned later", ["let app: INestApplication;", "probe = app;"]],
			["a parameter", ["function start(app: INestApplication) {", "\tprobe = app;", "}"]],
			["a name under a wrapper", ["let app: INestApplication;", "probe = app!;"]]
		])("returns true for %s", (_, code) => {
			expect.assertions(1);

			expect(containers(...code)).toStrictEqual([true]);
		});

		it.each([
			["a property", "\tprivate readonly moduleRef: ModuleRef;"],
			["a parameter property", "\tconstructor(private readonly moduleRef: ModuleRef) {}"]
		])("returns true for %s read through this", (_, member) => {
			expect.assertions(1);

			expect(containersInMethod(member, "this.moduleRef")).toStrictEqual([true]);
		});
	});

	describe("when the expression is a call that gives a container", () => {
		it.each([
			["a factory call", "probe = NestFactory.create(AppModule);"],
			["an awaited factory call", "probe = await NestFactory.create(AppModule);"],
			["a compiled testing module", "probe = await Test.createTestingModule({}).compile();"],
			["select on a container", "probe = (await NestFactory.create(AppModule)).select(UsersModule);"],
			[
				"createNestApplication on a container",
				"probe = (await Test.createTestingModule({}).compile()).createNestApplication();"
			]
		])("returns true for %s", (_, code) => {
			expect.assertions(1);

			expect(containers(code)).toStrictEqual([true]);
		});
	});

	describe("when the expression is a constant initialized with a container", () => {
		it.each([
			["an awaited factory call", ["const app = await NestFactory.create(AppModule);", "probe = app;"]],
			["a factory call", ["const app = NestFactory.createApplicationContext(AppModule);", "probe = app;"]],
			[
				"an application created from a testing module",
				[
					"const moduleRef = await Test.createTestingModule({}).compile();",
					"const app = moduleRef.createNestApplication();",
					"probe = app;"
				]
			],
			[
				"a module selected on an annotated container",
				["let app: INestApplication;", "const users = app.select(UsersModule);", "probe = users;"]
			],
			[
				"a factory call under another annotation",
				["const app: Application = await NestFactory.create(AppModule);", "probe = app;"]
			]
		])("returns true for %s", (_, code) => {
			expect.assertions(1);

			expect(containers(...code)).toStrictEqual([true]);
		});
	});

	describe("when the file does not show a container", () => {
		it.each([
			["a constant assigned from a helper", ["const app = await createApp();", "probe = app;"]],
			[
				"a variable initialized with a factory call",
				["let app = await NestFactory.create(AppModule);", "probe = app;"]
			],
			["a variable without an annotation", ["let app;", "probe = app;"]],
			["a constant of another type", ["const labels: Map<symbol, string> = new Map();", "probe = labels;"]],
			["a constant holding a Map", ["const labels = new Map();", "probe = labels;"]],
			["a container reached through another object", ["let context: Context;", "probe = context.app;"]],
			["select on something else", ["const users = database.select(UsersModule);", "probe = users;"]],
			["an undeclared name", ["probe = app;"]],
			["a constant that reads itself", ["const app = app.select(UsersModule);", "probe = app;"]]
		])("returns false for %s", (_, code) => {
			expect.assertions(1);

			expect(containers(...code)).toStrictEqual([false]);
		});

		it.each([
			["a field without an annotation", "\tmoduleRef = createModuleRef();", "this.moduleRef"],
			["a field of another type", "\tprivate readonly labels: Map<symbol, string>;", "this.labels"],
			["a member of a container field", "\tprivate readonly moduleRef: ModuleRef;", "this.moduleRef.container"]
		])("returns false for %s read through this", (_, member, read) => {
			expect.assertions(1);

			expect(containersInMethod(member, read)).toStrictEqual([false]);
		});
	});
});
