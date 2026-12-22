import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { isProjectFile } from "./is-project-file";

const source = typedCode('import { Module } from "@nestjs/common";', "export const used = Module;");
const reader = readerOf(source);

/** Whether the first file of the program whose path contains `fragment` is a file of the project. */
function isProject(fragment: string): boolean | undefined {
	const sourceFile = source.program.getSourceFiles().find((file) => file.fileName.includes(fragment));
	if (sourceFile === undefined) {
		return undefined;
	}

	return isProjectFile(reader, sourceFile);
}

describe(isProjectFile, () => {
	describe("when the file is source code the program compiles", () => {
		it("returns true", () => {
			expect.assertions(1);

			expect(isProject("typed-code-source.ts")).toBe(true);
		});
	});

	describe("when the file is not code of the project", () => {
		it.each([
			["a file of an installed package", "/node_modules/@nestjs/common/"],
			["a default library file", "/node_modules/typescript/lib/"]
		])("returns false for %s", (_, fragment) => {
			expect.assertions(1);

			expect(isProject(fragment)).toBe(false);
		});
	});
});
