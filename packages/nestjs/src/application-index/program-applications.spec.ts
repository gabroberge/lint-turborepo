import { describe, expect, it } from "vitest";

import { readerOf } from "../testing/reader-of";
import { tokenName } from "../testing/token-name";
import { typedCode } from "../testing/typed-code";
import { programApplications } from "./program-applications";

interface Created {
	calls: string[];
	complete: boolean;
	method: string;
	modules: string[];
	root: string;
}

const PREAMBLE = [
	'import { Module } from "@nestjs/common";',
	'import { NestFactory } from "@nestjs/core";',
	"@Module({})",
	"export class SharedModule {}",
	"@Module({ imports: [SharedModule] })",
	"export class ApiModule {",
	"	static forRoot(): unknown {",
	"		return { module: ApiModule };",
	"	}",
	"}",
	"@Module({ imports: [SharedModule] })",
	"export class WorkerModule {}",
	"declare function pick(): typeof ApiModule;"
];

/** The applications a project of the one file made of the preamble and `code` creates. */
function created(...code: string[]): Created[] {
	return programApplications(readerOf(typedCode(...PREAMBLE, ...code))).map((application) => ({
		calls: application.trace().calls.map((call) => call.method),
		complete: application.modules.complete,
		method: application.method,
		modules: application.modules.modules.map((reached) => tokenName(reached.module.token)),
		root: application.root.kind
	}));
}

describe(programApplications, { timeout: 60_000 }, () => {
	describe("a project that creates applications from module classes", () => {
		it("gives one application per call, with its method, its modules and what the code does with it", () => {
			expect.assertions(1);

			const applications = created(
				"export async function api(): Promise<void> {",
				"	const app = await NestFactory.create(ApiModule);",
				"	await app.listen(3000);",
				"}",
				"export async function worker(): Promise<void> {",
				"	const app = await NestFactory.createMicroservice(WorkerModule, {});",
				"	await app.listen();",
				"}"
			);

			expect(applications).toStrictEqual([
				{
					calls: ["listen"],
					complete: true,
					method: "create",
					modules: ["ApiModule", "SharedModule"],
					root: "reference"
				},
				{
					calls: ["listen"],
					complete: true,
					method: "createMicroservice",
					modules: ["WorkerModule", "SharedModule"],
					root: "reference"
				}
			]);
		});

		it("reads a root written as a call of a static method of a module", () => {
			expect.assertions(1);

			const applications = created("export const application = NestFactory.create(ApiModule.forRoot());");

			expect(applications).toMatchObject([
				{ complete: true, modules: ["ApiModule", "SharedModule"], root: "dynamic-module" }
			]);
		});

		it("gives the same applications when the program is asked again", () => {
			expect.assertions(1);

			const reader = readerOf(
				typedCode(...PREAMBLE, "export const application = NestFactory.create(ApiModule);")
			);

			expect(programApplications(reader)).toBe(programApplications(reader));
		});
	});

	describe("a root that cannot be read", () => {
		it.each([
			["the result of a call", "NestFactory.create(pick())"],
			["no argument", "NestFactory.create()"],
			["a spread argument", "NestFactory.create(...[ApiModule] as const)"]
		])("gives an incomplete application without modules for %s", (_, creation) => {
			expect.assertions(1);

			const applications = created(`export const application = ${creation};`);

			expect(applications).toMatchObject([{ complete: false, modules: [], root: "unknown" }]);
		});
	});

	describe("a project that calls no method of NestFactory", () => {
		it("gives no application", () => {
			expect.assertions(1);

			expect(created("export const root = ApiModule;")).toStrictEqual([]);
		});
	});
});
