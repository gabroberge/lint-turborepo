import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { workspaceFixture } from "../testing/workspace-fixture";
import { typescriptConfiguration } from "./typescript-configuration";

/** Reads the `tsconfig.json` holding `json`, in a new directory that also holds `files`, and gives its root names. */
function rootNamesOf(json: string, files: Readonly<Record<string, string>> = {}): string[] {
	return withTemporaryDirectory(tmpdir(), { ...files, "tsconfig.json": json }, (directory) =>
		typescriptConfiguration(ts, `${directory}/tsconfig.json`).rootNames.map((file) => file.slice(directory.length))
	);
}

describe(typescriptConfiguration, () => {
	it("lists the files the tsconfig file includes", () => {
		expect.assertions(1);

		expect(typescriptConfiguration(ts, `${workspaceFixture}/tsconfig.spec.json`).rootNames).toStrictEqual([
			`${workspaceFixture}/spec/harness.ts`
		]);
	});

	it("reads the compiler options the tsconfig file extends", () => {
		expect.assertions(1);

		expect(typescriptConfiguration(ts, `${workspaceFixture}/tsconfig.app.json`).options.strict).toBe(true);
	});

	it.each([
		["includes no file", '{ "include": ["*.ts"] }'],
		["lists no file", '{ "files": [] }'],
		["only references projects", '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }']
	])("lists no file for a tsconfig file that %s", (_name, json) => {
		expect.assertions(1);

		expect(rootNamesOf(json)).toStrictEqual([]);
	});

	describe("when the tsconfig file cannot be used", () => {
		it("throws for a tsconfig file that does not parse, naming it and the error", () => {
			expect.assertions(1);

			expect(() => rootNamesOf('{ "compilerOptions": { ')).toThrow(
				/^The TypeScript project of .*\/tsconfig\.json cannot be read: '\}' expected\./u
			);
		});

		it("throws for an invalid compiler option, naming it", () => {
			expect.assertions(1);

			const json = '{ "compilerOptions": { "nope": true }, "include": ["*.ts"] }';

			expect(() => rootNamesOf(json, { "card.ts": "" })).toThrow("Unknown compiler option 'nope'.");
		});

		it("throws for a file the tsconfig file extends and cannot read, naming it", () => {
			expect.assertions(1);

			const json = '{ "extends": "./missing.json", "include": ["*.ts"] }';

			expect(() => rootNamesOf(json, { "card.ts": "" })).toThrow(/cannot be read: .*missing\.json/u);
		});

		it("throws for a tsconfig file that does not exist", () => {
			expect.assertions(1);

			expect(() => typescriptConfiguration(ts, "/missing/tsconfig.json")).toThrow(
				/^The TypeScript project of \/missing\/tsconfig\.json cannot be read: /u
			);
		});
	});
});
