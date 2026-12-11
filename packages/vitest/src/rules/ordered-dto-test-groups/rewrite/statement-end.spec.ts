import { expressionStatement, identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { statementEnd } from "./statement-end";

const statementText = "run()";

function endIn(rest: string): number {
	return statementEnd(`${statementText}${rest}`, runStatement());
}

/** A statement whose range covers `run()`, the start of every source below. */
function runStatement(): ESTree.Statement {
	return { ...expressionStatement(identifier("run")), range: [0, statementText.length] };
}

describe(statementEnd, () => {
	it.each([
		["the statement itself", "\nnext();", 0],
		["a semicolon", ";\nnext();", 1],
		["the blanks after the semicolon", "; \t\nnext();", 3],
		["a line comment, up to its line break", "; // keep\nnext();", 9],
		["a line comment, up to a CRLF line break", "; // keep\r\nnext();", 9],
		["a line comment at the end of the source", "; // keep", 9],
		["a block comment and the blanks after it", "; /* keep */ \t\nnext();", 14]
	])("should include %s", (_kind, rest, length) => {
		expect.assertions(1);

		expect(endIn(rest)).toBe(statementText.length + length);
	});

	it("should stop before code that follows on the same line", () => {
		expect.assertions(1);

		expect(endIn("; next();")).toBe(statementText.length + 2);
	});

	it.each([
		["spans more than one line", "; /* keep\nmore */\nnext();"],
		["is not closed", "; /* keep"]
	])("should return -1 when a trailing block comment %s", (_kind, rest) => {
		expect.assertions(1);

		expect(endIn(rest)).toBe(-1);
	});
});
