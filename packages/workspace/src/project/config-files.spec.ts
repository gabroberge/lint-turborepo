import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { configFiles } from "./config-files";

/** The config files of `tsconfig.json` in a new directory holding `files`, as paths in that directory. */
function configFilesIn(files: Readonly<Record<string, string>>): string[] {
	return withTemporaryDirectory(tmpdir(), files, (directory) =>
		configFiles(ts, `${directory}/tsconfig.json`).map((file) => relative(directory, file))
	);
}

describe(configFiles, () => {
	it("gives the tsconfig file alone when it extends nothing", () => {
		expect.assertions(1);

		expect(configFilesIn({ "tsconfig.json": "{}" })).toStrictEqual(["tsconfig.json"]);
	});

	it("gives the files the tsconfig file extends, directly or not", () => {
		expect.assertions(1);

		const files = {
			"config/root.json": "{}",
			"tsconfig.base.json": '{ "extends": "./config/root.json" }',
			"tsconfig.json": '{ "extends": "./tsconfig.base.json" }'
		};

		expect(configFilesIn(files)).toStrictEqual(["tsconfig.json", "tsconfig.base.json", "config/root.json"]);
	});

	it("gives each of the files a tsconfig file extends", () => {
		expect.assertions(1);

		const files = {
			"first.json": "{}",
			"second.json": "{}",
			"tsconfig.json": '{ "extends": ["./first.json", "./second.json"] }'
		};

		expect(configFilesIn(files)).toStrictEqual(["tsconfig.json", "first.json", "second.json"]);
	});

	it("gives a file the tsconfig file extends that does not exist yet", () => {
		expect.assertions(1);

		expect(configFilesIn({ "tsconfig.json": '{ "extends": "./missing.json" }' })).toStrictEqual([
			"tsconfig.json",
			"missing.json"
		]);
	});

	it("leaves the projects the tsconfig file references", () => {
		expect.assertions(1);

		const files = {
			"tsconfig.app.json": "{}",
			"tsconfig.json": '{ "references": [{ "path": "./tsconfig.app.json" }] }'
		};

		expect(configFilesIn(files)).toStrictEqual(["tsconfig.json"]);
	});
});
