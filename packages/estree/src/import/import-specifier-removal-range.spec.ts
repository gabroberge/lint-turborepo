import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { importSpecifierRemovalRange } from "./import-specifier-removal-range";
import { namedSpecifiers } from "./named-specifiers";

/** `code` without the range found for the named specifier that binds `Target`. */
function withoutTarget(code: string): string {
	const [range] = visitCode<[number, number]>(code, "index.ts", (context, collect) => ({
		ImportDeclaration(node) {
			const specifier = namedSpecifiers(node).find((candidate) => candidate.local.name === "Target");
			if (specifier !== undefined) {
				collect(importSpecifierRemovalRange(context.sourceCode, node, specifier));
			}
		}
	}));
	if (range === undefined) {
		throw new Error("no named specifier binds Target");
	}

	return code.slice(0, range[0]) + code.slice(range[1]);
}

describe(importSpecifierRemovalRange, () => {
	describe("when other named specifiers stay", () => {
		it.each([
			["the first specifier", 'import { Target, A } from "x";'],
			["the last specifier", 'import { A, Target } from "x";'],
			["an aliased specifier", 'import { Source as Target, A } from "x";']
		])("removes %s with one comma", (_, code) => {
			expect.assertions(1);

			expect(withoutTarget(code)).toBe('import { A } from "x";');
		});

		it("leaves a trailing comma in place", () => {
			expect.assertions(1);

			expect(withoutTarget('import { A, Target, } from "x";')).toBe('import { A, } from "x";');
		});

		it("removes a specifier between two others", () => {
			expect.assertions(1);

			expect(withoutTarget('import { A, Target, B } from "x";')).toBe('import { A, B } from "x";');
		});

		it("removes the line of a specifier written on its own line", () => {
			expect.assertions(1);

			const code = lines("import {", "\tTarget,", "\tA", '} from "x";');

			expect(withoutTarget(code)).toBe(lines("import {", "\tA", '} from "x";'));
		});

		it("keeps the default import", () => {
			expect.assertions(1);

			expect(withoutTarget('import D, { A, Target } from "x";')).toBe('import D, { A } from "x";');
		});
	});

	describe("when only a default import stays", () => {
		it.each([
			["the braces", 'import D, { Target } from "x";'],
			["the braces with a trailing comma", 'import D, { Target, } from "x";']
		])("removes %s and the comma before them", (_, code) => {
			expect.assertions(1);

			expect(withoutTarget(code)).toBe('import D from "x";');
		});
	});

	describe("when the declaration imports nothing else", () => {
		it("removes the declaration and its line break", () => {
			expect.assertions(1);

			const code = lines('import { A } from "a";', 'import { Target } from "x";', "", "export const value = A;");

			expect(withoutTarget(code)).toBe(lines('import { A } from "a";', "", "export const value = A;"));
		});

		it("removes a declaration that ends the file", () => {
			expect.assertions(1);

			expect(withoutTarget('import { Target } from "x";')).toBe("");
		});

		it("keeps a comment that follows on the line", () => {
			expect.assertions(1);

			const code = lines('import { Target } from "x"; // kept', "export {};");

			expect(withoutTarget(code)).toBe(lines(" // kept", "export {};"));
		});
	});
});
