import { visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { importTypeKeywordRange } from "./import-type-keyword-range";

/** `code` without the range found for its first import declaration. */
function withoutKeyword(code: string): string {
	const [range] = visitCode<[number, number]>(code, "index.ts", (context, collect) => ({
		ImportDeclaration(node) {
			collect(importTypeKeywordRange(context.sourceCode, node));
		}
	}));
	if (range === undefined) {
		throw new Error("the code has no import declaration");
	}

	return code.slice(0, range[0]) + code.slice(range[1]);
}

describe(importTypeKeywordRange, () => {
	describe("when the declaration is `import type`", () => {
		it.each([
			["named specifiers", 'import type { A, B } from "x";', 'import { A, B } from "x";'],
			["a default specifier", 'import type A from "x";', 'import A from "x";'],
			["a namespace specifier", 'import type * as a from "x";', 'import * as a from "x";'],
			["no space before the brace", 'import type{ A } from "x";', 'import { A } from "x";'],
			["a line break after the keyword", 'import type\n{ A } from "x";', 'import { A } from "x";'],
			["a default specifier named type", 'import type type from "x";', 'import type from "x";']
		])("runs from the keyword to what follows it, with %s", (_, code, expected) => {
			expect.assertions(1);

			expect(withoutKeyword(code)).toBe(expected);
		});

		it("stops before a comment after the keyword", () => {
			expect.assertions(1);

			expect(withoutKeyword('import type /* a */ { A } from "x";')).toBe('import /* a */ { A } from "x";');
		});
	});

	describe("when the declaration is a value import", () => {
		it.each([['import { A } from "x";'], ['import { type A } from "x";'], ['import type from "x";']])(
			"throws for `%s`",
			(code) => {
				expect.assertions(1);

				expect(() => withoutKeyword(code)).toThrow("expected an `import type` declaration");
			}
		);
	});
});
