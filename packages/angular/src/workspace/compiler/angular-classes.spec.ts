import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { fixtureProgram } from "../testing/fixture-program";
import { workspaceFixture } from "../testing/workspace-fixture";
import { angularClasses } from "./angular-classes";

/** The path of the declaration file of `@angular/common` that the fixture program loaded and that declares `NgClass`. */
function commonDeclarationFile(): string {
	const file = fixtureProgram()
		.compiler.getCurrentProgram()
		.getSourceFiles()
		.find((candidate) => candidate.isDeclarationFile && /\bclass NgClass\b/u.test(candidate.text));
	if (file === undefined) {
		throw new Error("The fixture program does not declare NgClass");
	}

	return file.fileName;
}

/** The source file of the fixture program at `path`. Throws when the program does not hold it. */
function sourceFile(path: string): ts.SourceFile {
	const file = fixtureProgram().compiler.getCurrentProgram().getSourceFile(path);
	if (file === undefined) {
		throw new Error(`${path} is not in the fixture program`);
	}

	return file;
}

describe(angularClasses, { timeout: 60_000 }, () => {
	it("gives the directives and components of a file, with their selector and whether they are standalone", () => {
		expect.assertions(1);

		const { directives } = angularClasses(fixtureProgram(), sourceFile(`${workspaceFixture}/app/directives.ts`));

		expect(
			directives.map(({ declaration, selector, standalone }) => [declaration.name?.text, selector, standalone])
		).toStrictEqual([
			["Tip", "[appTip]", true],
			["Host", "[appHost]", true],
			["Hint", "[appHint]", false],
			["Note", "[appNote]", false],
			["Tips", "app-tips", true],
			["Custom", "app-custom", true],
			["Declared", "app-declared", false],
			["Poisoned", "app-poisoned", true]
		]);
	});

	it("gives the NgModules of a file, with what they export", () => {
		expect.assertions(1);

		const { ngModules } = angularClasses(fixtureProgram(), sourceFile(`${workspaceFixture}/app/directives.ts`));

		expect(
			ngModules.map(({ declaration, exports }) => [
				declaration.name?.text,
				exports.map((node) => node.name?.text)
			])
		).toStrictEqual([
			["HintModule", ["Hint"]],
			["HintsModule", ["HintModule"]],
			["DeclaredModule", []]
		]);
	});

	it("reads the directives of a package from its declaration file", () => {
		expect.assertions(1);

		const { directives } = angularClasses(fixtureProgram(), sourceFile(commonDeclarationFile()));

		expect(directives).toContainEqual(expect.objectContaining({ selector: "[ngClass]", standalone: true }));
	});

	it("reads a declaration file once", () => {
		expect.assertions(1);

		const file = sourceFile(commonDeclarationFile());

		expect(angularClasses(fixtureProgram(), file)).toBe(angularClasses(fixtureProgram(), file));
	});
});
