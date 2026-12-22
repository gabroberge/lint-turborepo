import { visitCode, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { packageRoot } from "../testing/package-root";
import { tokenName } from "../testing/token-name";
import type { LintedModuleIndex } from "./linted-module-index";
import { lintedModuleIndex } from "./linted-module-index";

const WORKER_MODULE = fixtureFile("apps/worker/src/worker.module.ts");
const SAVED = readFileSync(WORKER_MODULE, "utf8");
const UNSAVED = `${SAVED}\n@Module({})\nexport class UnsavedModule {}\n`;
const ORPHAN_PROJECT = {
	"held.ts": "export {};",
	"orphan.ts": "export {};",
	"tsconfig.json": '{ "compilerOptions": { "types": [] }, "files": ["held.ts"] }'
};

/** What a rule gets while ESLint lints `file` with the content `text`. */
function linted(file: string, text: string): (LintedModuleIndex | null)[] {
	return visitCode<LintedModuleIndex | null>(text, file, (context, collect) => ({
		Program() {
			collect(lintedModuleIndex(context));
		}
	}));
}

/** The names of the modules of the index a rule gets for the worker module of the fixture project, sorted. */
function moduleNames(text: string): string[] {
	const modules = linted(WORKER_MODULE, text).flatMap((found) => found?.index.modules ?? []);

	return modules.map((module) => tokenName(module.token)).toSorted();
}

describe(lintedModuleIndex, { timeout: 60_000 }, () => {
	describe("a file of a TypeScript project", () => {
		it("names the file as the tokens it declares do", () => {
			expect.assertions(1);

			expect(linted(WORKER_MODULE, SAVED).map((found) => found?.file)).toStrictEqual([WORKER_MODULE]);
		});

		it("gives the index of the whole project", () => {
			expect.assertions(1);

			expect(moduleNames(SAVED)).toStrictEqual([
				"AdminModule",
				"AppModule",
				"BrokenModule",
				"LaterModule",
				"SharedModule",
				"StandaloneModule",
				"UsersModule",
				"WorkerModule"
			]);
		});

		it("gives the program the index is built from, which holds the linted file", () => {
			expect.assertions(1);

			const [found] = linted(WORKER_MODULE, SAVED);

			expect(found?.reader.program.getSourceFile(WORKER_MODULE)?.text).toBe(SAVED);
		});

		it("gives the same index while nothing changes", () => {
			expect.assertions(1);

			expect(linted(WORKER_MODULE, SAVED)[0]?.index).toBe(linted(WORKER_MODULE, SAVED)[0]?.index);
		});
	});

	describe("when the linted text is an unsaved edit of the file", () => {
		it("holds the module the edit adds", () => {
			expect.assertions(1);

			expect(moduleNames(UNSAVED)).toContain("UnsavedModule");
		});

		it("drops it once the file is linted as saved again", () => {
			expect.assertions(1);

			const names = [moduleNames(UNSAVED), moduleNames(SAVED)].map((found) => found.includes("UnsavedModule"));

			expect(names).toStrictEqual([true, false]);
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
