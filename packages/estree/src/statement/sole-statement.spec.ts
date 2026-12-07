import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { soleStatement } from "./sole-statement";

function block(body: ESTree.Statement[]): ESTree.BlockStatement {
	return { body, type: "BlockStatement" } as unknown as ESTree.BlockStatement;
}

function emptyStatement(): ESTree.Statement {
	return { type: "EmptyStatement" } as ESTree.Statement;
}

describe(soleStatement, () => {
	it("returns a branch written without braces", () => {
		expect.assertions(1);

		const branch = emptyStatement();

		expect(soleStatement(branch)).toBe(branch);
	});

	it("returns the only statement of a block", () => {
		expect.assertions(1);

		const statement = emptyStatement();

		expect(soleStatement(block([statement]))).toBe(statement);
	});

	it.each([
		["an empty block", []],
		["a block with two statements", [emptyStatement(), emptyStatement()]]
	])("returns null for %s", (_, body) => {
		expect.assertions(1);

		expect(soleStatement(block(body))).toBeNull();
	});
});
