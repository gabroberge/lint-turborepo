import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { referencedConfigs } from "./referenced-configs";

/** The configs a `tsconfig.json` holding `json` references, as paths in its directory. */
function referencedBy(json: string): string[] {
	return withTemporaryDirectory(tmpdir(), { "tsconfig.json": json }, (directory) =>
		referencedConfigs(ts, `${directory}/tsconfig.json`).map((tsconfig) => relative(directory, tsconfig))
	);
}

describe(referencedConfigs, () => {
	it("gives the referenced tsconfig files in the order they are listed", () => {
		expect.assertions(1);

		const json = '{ "references": [{ "path": "./tsconfig.spec.json" }, { "path": "./tsconfig.app.json" }] }';

		expect(referencedBy(json)).toStrictEqual(["tsconfig.spec.json", "tsconfig.app.json"]);
	});

	it("reads a reference to a directory as its tsconfig.json", () => {
		expect.assertions(1);

		expect(referencedBy('{ "references": [{ "path": "./lib" }] }')).toStrictEqual(["lib/tsconfig.json"]);
	});

	it("reads a tsconfig file with comments", () => {
		expect.assertions(1);

		const json = '{ /* projects */ "references": [{ "path": "./tsconfig.app.json" }] }';

		expect(referencedBy(json)).toStrictEqual(["tsconfig.app.json"]);
	});

	it("gives nothing for a tsconfig file without references", () => {
		expect.assertions(1);

		expect(referencedBy("{}")).toStrictEqual([]);
	});

	it("gives nothing for a tsconfig file that does not exist", () => {
		expect.assertions(1);

		expect(referencedConfigs(ts, "/missing/tsconfig.json")).toStrictEqual([]);
	});
});
