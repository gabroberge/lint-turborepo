import { describe, expect, it } from "vitest";

import { typedFile } from "../testing/typed-file";
import { factoryCalls } from "./factory-calls";

/** Each call of a method of `NestFactory` in `code`, as `method(arguments)`, in source order. */
function calls(...code: string[]): string[] {
	const { reader, sourceFile } = typedFile(...code);

	return factoryCalls(reader).map((found) => {
		const written = found.call.arguments.map((argument) => argument.getText(sourceFile));

		return `${found.method}(${written.join(", ")})`;
	});
}

describe(factoryCalls, { timeout: 60_000 }, () => {
	describe("a project whose files call NestFactory of @nestjs/core", () => {
		it("gives each call with its method, in source order", () => {
			expect.assertions(1);

			const found = calls(
				'import { NestFactory } from "@nestjs/core";',
				"class AppModule {}",
				"class WorkerModule {}",
				"export async function main(): Promise<void> {",
				"	const app = await NestFactory.create(AppModule, { logger: false });",
				"	await app.listen(3000);",
				"	await NestFactory.createApplicationContext(WorkerModule);",
				"}"
			);

			expect(found).toStrictEqual([
				"create(AppModule, { logger: false })",
				"createApplicationContext(WorkerModule)"
			]);
		});

		it.each([
			["an alias of the import", 'import { NestFactory as Factory } from "@nestjs/core";', "Factory"],
			["a namespace import", 'import * as core from "@nestjs/core";', "core.NestFactory"]
		])("follows %s", (_, declaration, factory) => {
			expect.assertions(1);

			const found = calls(
				declaration,
				"class AppModule {}",
				`export const application = ${factory}.create(AppModule);`,
				"// NestFactory"
			);

			expect(found).toStrictEqual(["create(AppModule)"]);
		});

		it("gives the same calls when the program is asked again", () => {
			expect.assertions(1);

			const { reader } = typedFile(
				'import { NestFactory } from "@nestjs/core";',
				"class AppModule {}",
				"export const application = NestFactory.create(AppModule);"
			);

			expect(factoryCalls(reader)).toBe(factoryCalls(reader));
		});
	});

	describe("a project that calls no method of that NestFactory", () => {
		it.each([
			[
				"a NestFactory the file declares",
				["const NestFactory = { create: (): number => 1 };", "export const application = NestFactory.create();"]
			],
			[
				"a NestFactory of another package",
				['import { NestFactory } from "./factory";', "export const application = NestFactory.create();"]
			],
			[
				"a NestFactory that is never called",
				['import { NestFactory } from "@nestjs/core";', "export const factory = NestFactory;"]
			]
		])("gives nothing for %s", (_, code) => {
			expect.assertions(1);

			expect(calls(...code)).toStrictEqual([]);
		});
	});
});
