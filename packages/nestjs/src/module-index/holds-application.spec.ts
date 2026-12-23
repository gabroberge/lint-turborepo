import { describe, expect, it } from "vitest";

import { readerOf } from "../testing/reader-of";
import { typedCode } from "../testing/typed-code";
import { holdsApplication } from "./holds-application";

/** Whether a project of the one file made of `code` holds an application. */
function holds(...code: string[]): boolean {
	return holdsApplication(readerOf(typedCode(...code)));
}

describe(holdsApplication, { timeout: 60_000 }, () => {
	describe("a project with a file that calls NestFactory of @nestjs/core", () => {
		it("holds an application created from a named import", () => {
			expect.assertions(1);

			const held = holds(
				'import { NestFactory } from "@nestjs/core";',
				"class AppModule {}",
				"export const application = NestFactory.create(AppModule);"
			);

			expect(held).toBe(true);
		});

		it("holds an application context created inside a function, from a namespace import", () => {
			expect.assertions(1);

			const held = holds(
				'import * as core from "@nestjs/core";',
				"class AppModule {}",
				"export async function main(): Promise<void> {",
				"	await core.NestFactory.createApplicationContext(AppModule);",
				"}"
			);

			expect(held).toBe(true);
		});
	});

	describe("a project that starts no application", () => {
		it("holds none when NestFactory is imported and never called", () => {
			expect.assertions(1);

			expect(holds('import { NestFactory } from "@nestjs/core";', "export const factory = NestFactory;")).toBe(
				false
			);
		});

		it("holds none when the NestFactory it calls is not the one of @nestjs/core", () => {
			expect.assertions(1);

			const held = holds(
				"const NestFactory = { create: (): number => 1 };",
				"export const application = NestFactory.create();"
			);

			expect(held).toBe(false);
		});

		it("holds none in a file that does not name NestFactory", () => {
			expect.assertions(1);

			expect(holds("export class AppModule {}")).toBe(false);
		});
	});
});
