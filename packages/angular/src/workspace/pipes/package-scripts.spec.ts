import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { packageScripts } from "./package-scripts";

const MANIFEST = JSON.stringify({
	exports: { ".": { default: "./fesm2022/library.mjs", types: "./types/library.d.ts" } }
});

/** The scripts of a package holding `files`, as sorted paths in the package. */
function scriptsOf(files: Readonly<Record<string, string>>): string[] {
	return withTemporaryDirectory(tmpdir(), files, (directory) =>
		packageScripts(directory)
			.map((script) => script.slice(directory.length + 1))
			.toSorted((left, right) => left.localeCompare(right))
	);
}

describe(packageScripts, () => {
	it("gives the entry point the manifest names, and the chunks next to it", () => {
		expect.assertions(1);

		const scripts = scriptsOf({
			"fesm2022/_chunk.mjs": "",
			"fesm2022/library.mjs": "",
			"package.json": MANIFEST
		});

		expect(scripts).toStrictEqual(["fesm2022/_chunk.mjs", "fesm2022/library.mjs"]);
	});

	it("leaves the files that are not scripts, and the scripts of other directories", () => {
		expect.assertions(1);

		const scripts = scriptsOf({
			"fesm2022/library.mjs": "",
			"fesm2022/library.mjs.map": "",
			"locales/fr.js": "",
			"package.json": MANIFEST,
			"types/library.d.ts": ""
		});

		expect(scripts).toStrictEqual(["fesm2022/library.mjs"]);
	});

	it.each([
		["a package whose manifest names a directory that does not exist", { "package.json": MANIFEST }],
		["a package whose manifest does not parse", { "fesm2022/library.mjs": "", "package.json": "{" }],
		["a package without a manifest", { "fesm2022/library.mjs": "" }]
	])("gives nothing for %s", (_name, files) => {
		expect.assertions(1);

		expect(scriptsOf(files)).toStrictEqual([]);
	});
});
