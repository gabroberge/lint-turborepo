import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { packageEntrySources } from "./package-entry-sources";

const SOURCES = {
	"src/index.ts": 'export * from "./mailer";',
	"src/mailer.ts": "export class Mailer {}"
};

/**
 * The entry points of the package of `src/mailer.ts` in a new directory that
 * holds `SOURCES` and `files`, compiled to `dist`, as paths in that
 * directory. `rootDir` is the root directory the program declares, `src`
 * unless given: `null` for a program that declares none.
 */
function entrySources(files: Readonly<Record<string, string>>, rootDir: string | null = "src"): string[] | null {
	return withTemporaryDirectory(tmpdir(), { ...SOURCES, ...files }, (directory) => {
		const options: ts.CompilerOptions = { noEmit: true, noLib: true, outDir: join(directory, "dist"), types: [] };
		if (rootDir !== null) {
			options.rootDir = join(directory, rootDir);
		}

		const program = ts.createProgram(
			Object.keys(SOURCES).map((name) => join(directory, name)),
			options
		);
		const sources = packageEntrySources(program, join(directory, "src/mailer.ts"));
		if (sources === null) {
			return null;
		}

		return sources.map((source) => relative(directory, source.fileName));
	});
}

function manifest(content: unknown): Record<string, string> {
	return { "package.json": JSON.stringify(content) };
}

describe(packageEntrySources, { timeout: 60_000 }, () => {
	describe("a package whose entry point is a source file", () => {
		it("gives that file", () => {
			expect.assertions(1);

			expect(entrySources(manifest({ exports: { ".": "./src/index.ts" } }))).toStrictEqual(["src/index.ts"]);
		});
	});

	describe("a package whose entry points are compiled files", () => {
		it("gives the source they are compiled from, once", () => {
			expect.assertions(1);

			const built = manifest({ main: "./dist/index.js", types: "./dist/index.d.ts" });

			expect(entrySources(built)).toStrictEqual(["src/index.ts"]);
		});

		it("gives null when the output has no source at the same place", () => {
			expect.assertions(1);

			expect(entrySources(manifest({ main: "./dist/public/index.js" }))).toBeNull();
		});

		it("gives null when the program declares no root directory", () => {
			expect.assertions(1);

			expect(entrySources(manifest({ main: "./dist/index.js" }), null)).toBeNull();
		});
	});

	describe("a package whose entry point is a source file, in a program that declares no root directory", () => {
		it("gives that file", () => {
			expect.assertions(1);

			expect(entrySources(manifest({ exports: { ".": "./src/index.ts" } }), null)).toStrictEqual([
				"src/index.ts"
			]);
		});
	});

	describe("a package without an entry point among the sources of the program", () => {
		it("gives nothing when the manifest declares none", () => {
			expect.assertions(1);

			expect(entrySources(manifest({ name: "api", private: true }))).toStrictEqual([]);
		});

		it("gives nothing for a script outside the output directory that has no source", () => {
			expect.assertions(1);

			expect(entrySources(manifest({ main: "index.js" }))).toStrictEqual([]);
		});

		it("gives nothing without a package.json", () => {
			expect.assertions(1);

			expect(entrySources({})).toStrictEqual([]);
		});
	});

	describe("a package whose manifest cannot be read as a list of entry points", () => {
		it("gives null for an exports pattern", () => {
			expect.assertions(1);

			expect(entrySources(manifest({ exports: { "./*": "./dist/*.js" } }))).toBeNull();
		});

		it("gives null for a manifest that is not JSON", () => {
			expect.assertions(1);

			expect(entrySources({ "package.json": "{ main" })).toBeNull();
		});
	});
});
