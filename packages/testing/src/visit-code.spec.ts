import { describe, expect, it } from "vitest";

import { lines } from "./lines";
import { visitCode } from "./visit-code";

/** The name of each identifier of `code` with the number of variables its scope declares. */
function identifiers(code: string): string[] {
	return visitCode<string>(code, "index.ts", (context, collect) => ({
		Identifier(node) {
			collect(`${node.name}:${String(context.sourceCode.getScope(node).variables.length)}`);
		}
	}));
}

describe(visitCode, () => {
	it("collects what the visitor reports, in visit order", () => {
		expect.assertions(1);

		expect(identifiers(lines("const first: string = second;"))).toStrictEqual(["first:1", "second:1"]);
	});

	it("walks the code once", () => {
		expect.assertions(1);

		expect(identifiers("only;\n")).toHaveLength(1);
	});

	it("returns nothing when the visitor collects nothing", () => {
		expect.assertions(1);

		expect(identifiers("1;\n")).toStrictEqual([]);
	});

	describe("when the code does not parse", () => {
		it("throws the parse error", () => {
			expect.assertions(1);

			expect(() => identifiers("const = ;\n")).toThrow(/^visitCode: /u);
		});
	});
});
