import { describe, expect, it } from "vitest";

import { fixtureProgram } from "../testing/fixture-program";
import { workspaceFixture } from "../testing/workspace-fixture";
import { ownSourceFiles } from "./own-source-files";

/** The names of the files `ownSourceFiles` gives for the fixture program. */
function ownFileNames(): string[] {
	return ownSourceFiles(fixtureProgram()).map((sourceFile) => sourceFile.fileName);
}

describe(ownSourceFiles, { timeout: 60_000 }, () => {
	it("gives the files the project writes", () => {
		expect.assertions(1);

		expect(ownFileNames()).toContain(`${workspaceFixture}/app/card.ts`);
	});

	it("leaves the declaration files", () => {
		expect.assertions(1);

		expect(ownFileNames().filter((name) => name.endsWith(".d.ts"))).toStrictEqual([]);
	});

	it("leaves the files Angular adds to type-check templates", () => {
		expect.assertions(1);

		expect(ownFileNames().filter((name) => name.endsWith(".ngtypecheck.ts"))).toStrictEqual([]);
	});

	it("gives files of the program that types the templates", () => {
		expect.assertions(1);

		const current = fixtureProgram().compiler.getCurrentProgram();

		expect(ownSourceFiles(fixtureProgram()).every((file) => current.getSourceFile(file.fileName) === file)).toBe(
			true
		);
	});
});
