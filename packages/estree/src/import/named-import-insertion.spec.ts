import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { TextInsertion } from "./named-import-insertion";
import { namedImportInsertion } from "./named-import-insertion";

/** What makes `code` import `Target` from `x`. */
function insertion(code: string): TextInsertion | null {
	const [found] = visitCode<TextInsertion | null>(code, "index.ts", (_, collect) => ({
		Program(node) {
			collect(namedImportInsertion(node, "Target", "x"));
		}
	}));
	if (found === undefined) {
		throw new Error("the program was not visited");
	}

	return found;
}

/** `code` once it imports `Target` from `x`. */
function withTarget(code: string): string {
	const found = insertion(code);
	if (found === null) {
		return code;
	}

	return code.slice(0, found.position) + found.text + code.slice(found.position);
}

describe(namedImportInsertion, () => {
	describe("when a value import of the module has named specifiers", () => {
		it.each([
			["after the only specifier", 'import { A } from "x";', 'import { A, Target } from "x";'],
			[
				"after the last specifier",
				'import D, { A, B as C } from "x";',
				'import D, { A, B as C, Target } from "x";'
			],
			["before a trailing comma", 'import { A, } from "x";', 'import { A, Target, } from "x";'],
			["after an inline type specifier", 'import { type A } from "x";', 'import { type A, Target } from "x";'],
			[
				"beside the name imported under an alias",
				'import { Target as Other } from "x";',
				'import { Target as Other, Target } from "x";'
			],
			[
				"beside the name imported as a type",
				'import { type Target as Kind, A } from "x";',
				'import { type Target as Kind, A, Target } from "x";'
			]
		])("adds the name %s", (_, code, expected) => {
			expect.assertions(1);

			expect(withTarget(code)).toBe(expected);
		});

		it("adds the name on the line of a specifier written on its own line", () => {
			expect.assertions(1);

			const code = lines("import {", "\tA", '} from "x";');

			expect(withTarget(code)).toBe(lines("import {", "\tA, Target", '} from "x";'));
		});
	});

	describe("when no value import of the module has named specifiers", () => {
		it.each([
			["an import of another module", 'import { Target } from "y";'],
			["a type-only import of the module", 'import type { Target } from "x";'],
			["a default import of the module", 'import x from "x";'],
			["a namespace import of the module", 'import * as x from "x";']
		])("adds a declaration after %s", (_, existing) => {
			expect.assertions(1);

			const code = lines(existing, "", "export {};");

			expect(withTarget(code)).toBe(lines(existing, 'import { Target } from "x";', "", "export {};"));
		});

		it("adds the declaration after the last import", () => {
			expect.assertions(1);

			const code = lines('import { A } from "a";', 'import { B } from "b";', "export const value = [A, B];");

			expect(withTarget(code)).toBe(
				lines(
					'import { A } from "a";',
					'import { B } from "b";',
					'import { Target } from "x";',
					"export const value = [A, B];"
				)
			);
		});
	});

	describe("when the file has no import", () => {
		it("adds the declaration before the first statement, after the comments above it", () => {
			expect.assertions(1);

			const code = lines("// A file.", "export const value = 1;");

			expect(withTarget(code)).toBe(
				lines("// A file.", 'import { Target } from "x";', "export const value = 1;")
			);
		});

		it("adds the declaration to an empty file", () => {
			expect.assertions(1);

			expect(withTarget("")).toBe('import { Target } from "x";\n');
		});
	});

	describe("when the file already imports the value under its name", () => {
		it.each([
			["alone", 'import { Target } from "x";'],
			["among others", 'import D, { A, Target } from "x";'],
			["in a second declaration of the module", lines('import { A } from "x";', 'import { Target } from "x";')]
		])("inserts nothing for the name imported %s", (_, code) => {
			expect.assertions(1);

			expect(insertion(code)).toBeNull();
		});
	});
});
