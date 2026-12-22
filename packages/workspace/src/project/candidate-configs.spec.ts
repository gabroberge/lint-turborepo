import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { workspaceFixture } from "../testing/workspace-fixture";
import { candidateConfigs } from "./candidate-configs";

/** The candidate configs of `file` in a new directory holding `files`, as paths in that directory. */
function candidatesIn(files: Readonly<Record<string, string>>, file: string): string[] {
	return withTemporaryDirectory(tmpdir(), files, (directory) =>
		candidateConfigs(() => ts, `${directory}/${file}`).map((tsconfig) => relative(directory, tsconfig))
	);
}

describe(candidateConfigs, () => {
	it("gives the nearest tsconfig.json above the file, then the projects it references", () => {
		expect.assertions(1);

		expect(candidateConfigs(() => ts, `${workspaceFixture}/app/views/remote.html`)).toStrictEqual([
			`${workspaceFixture}/tsconfig.json`,
			`${workspaceFixture}/tsconfig.app.json`,
			`${workspaceFixture}/tsconfig.spec.json`
		]);
	});

	it("stops at the nearest tsconfig.json", () => {
		expect.assertions(1);

		const files = { "app/tsconfig.json": "{}", "tsconfig.json": "{}" };

		expect(candidatesIn(files, "app/card.html")).toStrictEqual(["app/tsconfig.json"]);
	});

	it("follows the references of a referenced project", () => {
		expect.assertions(1);

		const files = {
			"tsconfig.app.json": '{ "references": [{ "path": "./tsconfig.lib.json" }] }',
			"tsconfig.json": '{ "references": [{ "path": "./tsconfig.app.json" }] }',
			"tsconfig.lib.json": "{}"
		};

		expect(candidatesIn(files, "card.html")).toStrictEqual([
			"tsconfig.json",
			"tsconfig.app.json",
			"tsconfig.lib.json"
		]);
	});

	it("reads a reference to a directory as its tsconfig.json", () => {
		expect.assertions(1);

		const files = { "lib/tsconfig.json": "{}", "tsconfig.json": '{ "references": [{ "path": "./lib" }] }' };

		expect(candidatesIn(files, "card.html")).toStrictEqual(["tsconfig.json", "lib/tsconfig.json"]);
	});

	it("gives a project once when projects reference each other", () => {
		expect.assertions(1);

		const files = {
			"tsconfig.app.json": '{ "references": [{ "path": "./tsconfig.json" }] }',
			"tsconfig.json": '{ "references": [{ "path": "./tsconfig.app.json" }] }'
		};

		expect(candidatesIn(files, "card.html")).toStrictEqual(["tsconfig.json", "tsconfig.app.json"]);
	});

	it("skips a referenced project that does not exist", () => {
		expect.assertions(1);

		const files = { "tsconfig.json": '{ "references": [{ "path": "./tsconfig.missing.json" }] }' };

		expect(candidatesIn(files, "card.html")).toStrictEqual(["tsconfig.json"]);
	});

	it("gives nothing without a tsconfig.json above the file", () => {
		expect.assertions(1);

		expect(candidatesIn({}, "card.html")).toStrictEqual([]);
	});
});
