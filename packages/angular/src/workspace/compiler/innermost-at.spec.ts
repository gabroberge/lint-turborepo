import { describe, expect, it } from "vitest";

import { angularCompiler } from "./angular-compiler";
import { innermostAt } from "./innermost-at";

const { ts } = angularCompiler();
const text = "const a = f(g(1));";
const file = ts.createSourceFile("a.ts", text, ts.ScriptTarget.ES2023, true);

/** The text of the innermost call that covers the position of `needle`, or `null`. */
function callAround(needle: string): string | null {
	return innermostAt(file, text.indexOf(needle), (node) => {
		if (ts.isCallExpression(node)) {
			return node.getText(file);
		}

		return null;
	});
}

describe(innermostAt, () => {
	it("gives what is picked for the innermost node that covers the position", () => {
		expect.assertions(1);

		expect(callAround("1")).toBe("g(1)");
	});

	it("gives what is picked for an outer node when the inner ones give nothing", () => {
		expect.assertions(1);

		expect(callAround("f")).toBe("f(g(1))");
	});

	it("gives null when nothing is picked", () => {
		expect.assertions(1);

		expect(callAround("const")).toBeNull();
	});
});
