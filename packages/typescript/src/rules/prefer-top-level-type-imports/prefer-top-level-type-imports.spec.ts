import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { preferTopLevelTypeImportsRule } from "./prefer-top-level-type-imports";
import { lint } from "./testing/lint";

const inlineType = {
	messageId: "inlineType",
	ruleId: "typescript/prefer-top-level-type-imports"
};

describe("prefer-top-level-type-imports meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(preferTopLevelTypeImportsRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(preferTopLevelTypeImportsRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(preferTopLevelTypeImportsRule.meta?.fixable).toBe("code");
	});
});

describe("prefer-top-level-type-imports", () => {
	describe("when the import has no inline type specifier", () => {
		it.each([
			['import type { A } from "x";'],
			['import { A, B } from "x";'],
			['import D from "x";'],
			['import * as NS from "x";'],
			['import D, * as NS from "x";'],
			['import "x";'],
			['import {} from "x";'],
			['import { type } from "x";']
		])("does not report %s", (statement) => {
			expect.assertions(2);

			const code = lines(statement);
			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});

	describe("when every named specifier is an inline type", () => {
		it("moves type to the top of the import", () => {
			expect.assertions(2);

			const result = lint(lines('import { type A } from "x";'));

			expect(result.messages).toMatchObject([inlineType]);
			expect(result.output).toBe(lines('import type { A } from "x";'));
		});

		it("keeps aliases and every specifier", () => {
			expect.assertions(2);

			const result = lint(lines('import { type A, type B as C } from "x";'));

			expect(result.messages).toMatchObject([inlineType]);
			expect(result.output).toBe(lines('import type { A, B as C } from "x";'));
		});

		it("keeps import attributes", () => {
			expect.assertions(1);

			const result = lint(lines('import { type A } from "./a.json" with { type: "json" };'));

			expect(result.output).toBe(lines('import type { A } from "./a.json" with { type: "json" };'));
		});
	});

	describe("when the import also brings in values", () => {
		it("moves a leading inline type to its own import type", () => {
			expect.assertions(2);

			const result = lint(lines('import { type A, B } from "x";'));

			expect(result.messages).toMatchObject([inlineType]);
			expect(result.output).toBe(lines('import { B } from "x";', 'import type { A } from "x";'));
		});

		it("moves a trailing inline type without leaving a dangling comma", () => {
			expect.assertions(1);

			const result = lint(lines('import { B, type A } from "x";'));

			expect(result.output).toBe(lines('import { B } from "x";', 'import type { A } from "x";'));
		});

		it("gathers every inline type into one import type", () => {
			expect.assertions(2);

			const result = lint(lines('import { type A, B, type C, D, type E } from "x";'));

			expect(result.messages).toHaveLength(1);
			expect(result.output).toBe(lines('import { B, D } from "x";', 'import type { A, C, E } from "x";'));
		});

		it("handles consecutive inline types after the last value", () => {
			expect.assertions(1);

			const result = lint(lines('import { B, type A, type C } from "x";'));

			expect(result.output).toBe(lines('import { B } from "x";', 'import type { A, C } from "x";'));
		});

		it("keeps a default import next to the values", () => {
			expect.assertions(1);

			const result = lint(lines('import D, { type A, B } from "x";'));

			expect(result.output).toBe(lines('import D, { B } from "x";', 'import type { A } from "x";'));
		});

		it("copies import attributes to the new import", () => {
			expect.assertions(1);

			const result = lint(lines('import { type A, B } from "./a.json" with { type: "json" };'));

			expect(result.output).toBe(
				lines(
					'import { B } from "./a.json" with { type: "json" };',
					'import type { A } from "./a.json" with { type: "json" };'
				)
			);
		});

		it("works on an import written over several lines", () => {
			expect.assertions(1);

			const result = lint(lines("import {", "\ttype A,", "\tB,", '} from "x";'));

			expect(result.output).toBe(lines("import {", "\tB,", '} from "x";', 'import type { A } from "x";'));
		});
	});

	describe("when the only other specifier is a default import", () => {
		it("leaves the default import without braces", () => {
			expect.assertions(2);

			const result = lint(lines('import D, { type A } from "x";'));

			expect(result.messages).toMatchObject([inlineType]);
			expect(result.output).toBe(lines('import D from "x";', 'import type { A } from "x";'));
		});

		it("does so for several inline types", () => {
			expect.assertions(1);

			const result = lint(lines('import D, { type A, type B } from "x";'));

			expect(result.output).toBe(lines('import D from "x";', 'import type { A, B } from "x";'));
		});
	});

	describe("when the statement has no semicolon", () => {
		it("does not add one", () => {
			expect.assertions(1);

			const result = lint(lines('import { type A, B } from "x"'));

			expect(result.output).toBe(lines('import { B } from "x"', 'import type { A } from "x"'));
		});
	});

	describe("when the import is indented", () => {
		it("indents the new import the same way", () => {
			expect.assertions(1);

			const result = lint(lines('declare module "m" {', '\timport { type A, B } from "x";', "}"));

			expect(result.output).toBe(
				lines('declare module "m" {', '\timport { B } from "x";', '\timport type { A } from "x";', "}")
			);
		});
	});
});
