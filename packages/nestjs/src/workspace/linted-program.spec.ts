import { visitCode, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import type { Context } from "@oxlint/plugins";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Program } from "typescript";
import { describe, expect, it } from "vitest";

import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { packageRoot } from "../testing/package-root";
import type { LintedProgram } from "./linted-program";
import { lintedProgram } from "./linted-program";

const WORKER_MODULE = fixtureFile("apps/worker/src/worker.module.ts");
const SAVED = readFileSync(WORKER_MODULE, "utf8");
const UNSAVED = `${SAVED}\nexport const unsaved = 1;\n`;
const ORPHAN_PROJECT = {
	"held.ts": "export {};",
	"orphan.ts": "export {};",
	"tsconfig.json": '{ "compilerOptions": { "types": [] }, "files": ["held.ts"] }'
};

/** What a rule gets while ESLint lints `file` with the content `text`. */
function linted(file: string, text: string): (LintedProgram | null)[] {
	return visitCode<LintedProgram | null>(text, file, (context, collect) => ({
		Program() {
			collect(lintedProgram(context));
		}
	}));
}

describe(lintedProgram, { timeout: 60_000 }, () => {
	describe("a file of a TypeScript project", () => {
		it("gives the file as the program holds it", () => {
			expect.assertions(1);

			const [found] = linted(WORKER_MODULE, SAVED);

			expect(found?.sourceFile).toBe(found?.program.getSourceFile(WORKER_MODULE));
		});

		it("gives the program of the project, with its compiler options", () => {
			expect.assertions(1);

			expect(linted(WORKER_MODULE, SAVED)[0]?.program.getCompilerOptions()).toMatchObject({
				emitDecoratorMetadata: true,
				experimentalDecorators: true
			});
		});

		it("gives the same program while nothing changes", () => {
			expect.assertions(1);

			expect(linted(WORKER_MODULE, SAVED)[0]?.program).toBe(linted(WORKER_MODULE, SAVED)[0]?.program);
		});
	});

	describe("when the linted text is an unsaved edit of the file", () => {
		it("gives the file with the linted text", () => {
			expect.assertions(1);

			expect(linted(WORKER_MODULE, UNSAVED).map((found) => found?.sourceFile.text)).toStrictEqual([UNSAVED]);
		});
	});

	describe("when the linter built a program for the file", () => {
		it("gives the program of the linter", () => {
			expect.assertions(1);

			const offered = Object.create(linted(WORKER_MODULE, SAVED)[0]?.program ?? null) as Program;
			const found = visitCode<LintedProgram | null>(SAVED, WORKER_MODULE, (context, collect) => ({
				Program() {
					const sourceCode = Object.create(context.sourceCode, {
						parserServices: { value: { program: offered } }
					}) as Context["sourceCode"];

					collect(lintedProgram(Object.create(context, { sourceCode: { value: sourceCode } }) as Context));
				}
			}));

			expect(found[0]?.program).toBe(offered);
		});
	});

	describe("when no project holds the file", () => {
		it("gives null", () => {
			expect.assertions(1);

			const found = withTemporaryDirectory(join(packageRoot, "fixtures"), ORPHAN_PROJECT, (directory) =>
				linted(join(directory, "orphan.ts"), "export {};")
			);

			expect(found).toStrictEqual([null]);
		});
	});

	describe("when the text is linted under a name that is not an absolute path", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(linted("worker.module.ts", SAVED)).toStrictEqual([null]);
		});
	});
});
