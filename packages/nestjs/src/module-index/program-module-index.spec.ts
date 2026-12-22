import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { fixtureReader } from "../testing/module-index-fixture/fixture-reader";
import { programModuleIndex } from "./program-module-index";

const WORKER_MODULE = "apps/worker/src/worker.module.ts";

describe(programModuleIndex, { timeout: 60_000 }, () => {
	const { program } = fixtureReader();

	describe("the index of a program", () => {
		it("holds the modules of the program", () => {
			expect.assertions(1);

			expect(programModuleIndex(ts, program).modules).toHaveLength(8);
		});

		it("is the same on every call", () => {
			expect.assertions(1);

			expect(programModuleIndex(ts, program)).toBe(programModuleIndex(ts, program));
		});
	});

	describe("when another program holds an unsaved edit of a module file", () => {
		const unsaved = `${readFileSync(fixtureFile(WORKER_MODULE), "utf8")}\n@Module({})\nexport class UnsavedModule {}\n`;
		const edited = fixtureReader(WORKER_MODULE, unsaved).program;

		it("gives that program an index of its own, with the edit", () => {
			expect.assertions(1);

			expect(programModuleIndex(ts, edited).modules).toHaveLength(9);
		});

		it("leaves the index of the first program as it was", () => {
			expect.assertions(1);

			expect(programModuleIndex(ts, program).modules).toHaveLength(8);
		});
	});
});
