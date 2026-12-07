import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { preferTopLevelTypeImportsRule } from "./prefer-top-level-type-imports";
import { fixOnce } from "./testing/fix-once";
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

		it("keeps a comment between type and the name", () => {
			expect.assertions(1);

			const result = lint(lines('import { type /* a */ A, type B /* b */ } from "x";'));

			expect(result.output).toBe(lines('import type { /* a */ A, B /* b */ } from "x";'));
		});

		// With verbatimModuleSyntax, `import { type A } from "x"` still loads
		// "x" at runtime (TypeScript emits `import {} from "x"`), while
		// `import type` is erased. The fix drops that load on purpose, like
		// typescript-eslint's no-import-type-side-effects: an import that only
		// brings in types is not a way to run a module.
		it("erases the import entirely, side-effect load included", () => {
			expect.assertions(1);

			const result = lint(lines('import { type A, type B } from "./polyfill";'));

			expect(result.output).toBe(lines('import type { A, B } from "./polyfill";'));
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

	describe("when the specifiers have comments", () => {
		it("moves a comment between type and the name with the type", () => {
			expect.assertions(1);

			const result = lint(lines('import { type /* a */ A, B } from "x";'));

			expect(result.output).toBe(lines('import { B } from "x";', 'import type { /* a */ A } from "x";'));
		});

		it("moves the comments around a moved specifier with it", () => {
			expect.assertions(1);

			const result = lint(lines('import { /* before */ type A /* after */, B } from "x";'));

			expect(result.output).toBe(
				lines('import { B } from "x";', 'import type { /* before */ A /* after */ } from "x";')
			);
		});

		it("leaves the comment of a value that stays", () => {
			expect.assertions(1);

			const result = lint(lines('import { type A, /* b */ B } from "x";'));

			expect(result.output).toBe(lines('import { /* b */ B } from "x";', 'import type { A } from "x";'));
		});

		it("leaves the comment after a value that stays", () => {
			expect.assertions(1);

			const result = lint(lines('import { B /* b */, type A } from "x";'));

			expect(result.output).toBe(lines('import { B /* b */ } from "x";', 'import type { A } from "x";'));
		});

		it("keeps a comment inside the braces after a default import", () => {
			expect.assertions(1);

			const result = lint(lines('import D /* d */, { type A /* a */ } from "x";'));

			expect(result.output).toBe(lines('import D /* d */ from "x";', 'import type { A /* a */ } from "x";'));
		});

		it("writes the new import over several lines to keep line comments", () => {
			expect.assertions(1);

			const result = lint(
				lines(
					"import {",
					"\t// the A type",
					"\ttype A,",
					"\tB, // a value",
					"\ttype C // the C type",
					'} from "x";'
				)
			);

			expect(result.output).toBe(
				lines(
					"import {",
					"\tB, // a value",
					'} from "x";',
					"import type {",
					"\t// the A type",
					"\tA,",
					"\tC, // the C type",
					'} from "x";'
				)
			);
		});
	});

	describe("when a line comment ends the line before a removed type", () => {
		it("keeps the line break that ends the comment", () => {
			expect.assertions(2);

			const result = lint(lines("import {", "\tB, // about B", '\ttype A } from "x";'));

			expect(result.output).toBe(
				lines("import {", "\tB, // about B", ' } from "x";', 'import type { A } from "x";')
			);
			expect(lint(result.output).messages).toStrictEqual([]);
		});
	});

	describe("when a comment sits between the default import and the braces", () => {
		it("keeps the comment", () => {
			expect.assertions(1);

			const result = lint(lines('import D, /* important */ { type A } from "x";'));

			expect(result.output).toBe(lines('import D /* important */ from "x";', 'import type { A } from "x";'));
		});
	});

	describe("when a suppression directive depends on the line of the import", () => {
		it.each([
			[
				"a directive for the next line",
				["// eslint-disable-next-line no-restricted-imports", 'import { type A, B } from "x";']
			],
			[
				"an oxlint directive for the next line",
				["// oxlint-disable-next-line no-restricted-imports", 'import D, { type A } from "x";']
			],
			[
				"a directive for its own line",
				['import { type A, B } from "x"; // eslint-disable-line no-restricted-imports']
			],
			[
				"a directive inside the braces",
				["import {", "\ttype A, // oxlint-disable-line no-restricted-imports", "\tB,", '} from "x";']
			],
			["a TypeScript suppression", ["// @ts-expect-error: x has no types", 'import { type A, B } from "x";']]
		])("reports without a fix for %s", (_, rows) => {
			expect.assertions(2);

			const code = lines(...rows);
			const result = lint(code);

			expect(result.messages).toMatchObject([inlineType]);
			expect(result.output).toBe(code);
		});

		it("still moves type to the top, which keeps every line in place", () => {
			expect.assertions(1);

			const result = lint(
				lines("// eslint-disable-next-line no-restricted-imports", 'import { type A } from "x";')
			);

			expect(result.output).toBe(
				lines("// eslint-disable-next-line no-restricted-imports", 'import type { A } from "x";')
			);
		});
	});

	describe("when the fix is applied once", () => {
		it.each([
			['import { type /* a */ A, type B /* b */ } from "x";'],
			['import { /* before */ type A /* after */, B, type C } from "x"; // note'],
			['import D /* d */, /* e */ { type A /* a */ } from "x";'],
			["import {", "\t// the A type", "\ttype A,", "\tB, // a value", "\ttype C // the C type", '} from "x";'],
			["import {", "\tB, // about B", '\ttype A } from "x";']
		])("leaves valid code with nothing left to fix: %s", (...rows) => {
			expect.assertions(1);

			const fixed = fixOnce(lines(...rows));

			expect(lint(fixed).messages).toStrictEqual([]);
		});
	});

	describe("when a comment follows the statement", () => {
		it("keeps the comment on the original import", () => {
			expect.assertions(1);

			const result = lint(lines('import { type A, B } from "x"; // note'));

			expect(result.output).toBe(lines('import { B } from "x"; // note', 'import type { A } from "x";'));
		});

		it("keeps every comment on that line", () => {
			expect.assertions(1);

			const result = lint(lines('import D, { type A } from "x" /* one */ // two', "const c = 1;"));

			expect(result.output).toBe(
				lines('import D from "x" /* one */ // two', 'import type { A } from "x"', "const c = 1;")
			);
		});

		it("does not take a comment from the next line", () => {
			expect.assertions(1);

			const result = lint(lines('import { type A, B } from "x";', "// next"));

			expect(result.output).toBe(lines('import { B } from "x";', 'import type { A } from "x";', "// next"));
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
