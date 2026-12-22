import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { angularCompiler } from "./angular-compiler";
import { configurationErrors } from "./configuration-errors";

/** The configuration errors of a `tsconfig.json` holding `json`, in a new directory that also holds `files`. */
function errorsOf(json: string, files: Readonly<Record<string, string>> = {}): string[] {
	return withTemporaryDirectory(tmpdir(), { ...files, "tsconfig.json": json }, (directory) =>
		configurationErrors(angularCompiler().ngc.readConfiguration(`${directory}/tsconfig.json`).errors)
	);
}

describe(configurationErrors, () => {
	it("gives the message of a tsconfig file that does not parse", () => {
		expect.assertions(1);

		expect(errorsOf('{ "compilerOptions": { ')).toStrictEqual(["'}' expected."]);
	});

	it("gives the message of each invalid compiler option", () => {
		expect.assertions(1);

		const json = '{ "compilerOptions": { "nope": true, "alsoNope": true }, "include": ["*.ts"] }';

		expect(errorsOf(json, { "card.ts": "" })).toStrictEqual([
			"Unknown compiler option 'nope'.",
			"Unknown compiler option 'alsoNope'."
		]);
	});

	it("gives the message of a file the tsconfig file extends and cannot read", () => {
		expect.assertions(1);

		const [message] = errorsOf('{ "extends": "./missing.json", "include": ["*.ts"] }', { "card.ts": "" });

		expect(message).toMatch(/^Cannot read file '.*missing\.json'\.$/u);
	});

	it.each([
		["includes no file", '{ "include": ["*.ts"] }'],
		["lists no file", '{ "files": [] }'],
		["only references projects", '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }']
	])("gives nothing for a tsconfig file that %s", (_name, json) => {
		expect.assertions(1);

		expect(errorsOf(json)).toStrictEqual([]);
	});

	it("gives nothing for a valid tsconfig file", () => {
		expect.assertions(1);

		expect(errorsOf('{ "include": ["*.ts"] }', { "card.ts": "" })).toStrictEqual([]);
	});
});
