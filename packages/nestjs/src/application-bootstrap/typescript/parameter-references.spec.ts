import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedFile } from "../testing/typed-file";
import { parameterReferences } from "./parameter-references";

/** The line of each reference to the parameter at `index` of the first function `code` declares, or `null`. */
function referenceLines(index: number, ...code: string[]): number[] | null {
	const { reader, sourceFile } = typedFile(...code);
	const fn = sourceFile.statements.find(ts.isFunctionDeclaration);
	if (fn === undefined) {
		throw new Error("referenceLines: the code declares no function");
	}

	const references = parameterReferences(reader, fn, index);
	if (references === null) {
		return null;
	}

	return references.map((reference) => sourceFile.getLineAndCharacterOfPosition(reference.getStart()).line + 1);
}

describe(parameterReferences, () => {
	describe("when the parameter is a plain name", () => {
		it("gives the identifiers that refer to it", () => {
			expect.assertions(1);

			const found = referenceLines(
				1,
				"function setup(options: object, app: App): void {",
				"	app.listen();",
				"	configure(app, options);",
				"}"
			);

			expect(found).toStrictEqual([2, 3]);
		});

		it("leaves out a variable of an inner scope with the same name", () => {
			expect.assertions(1);

			const found = referenceLines(
				0,
				"function setup(app: App): void {",
				"	app.init();",
				"	{",
				"		const app = create();",
				"		app.listen();",
				"	}",
				"}"
			);

			expect(found).toStrictEqual([2]);
		});
	});

	describe("when the parameter cannot stand for its argument", () => {
		it.each([
			["a missing parameter", 1, "function setup(app: App): void {}"],
			["a destructured parameter", 0, "function setup({ server }: App): void {}"],
			["a rest parameter", 0, "function setup(...apps: App[]): void {}"],
			["a parameter with a default", 0, "function setup(app = fallback): void {}"],
			["a function that declares this", 1, "function setup(this: Host, app: App): void {}"]
		])("gives null for %s", (_, index, code) => {
			expect.assertions(1);

			expect(referenceLines(index, code)).toBeNull();
		});
	});
});
