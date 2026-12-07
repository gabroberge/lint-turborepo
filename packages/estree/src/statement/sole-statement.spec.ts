import { blockStatement, emptyStatement } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { soleStatement } from "./sole-statement";

describe(soleStatement, () => {
	it("returns a branch written without braces", () => {
		expect.assertions(1);

		const branch = emptyStatement();

		expect(soleStatement(branch)).toBe(branch);
	});

	it("returns the only statement of a block", () => {
		expect.assertions(1);

		const statement = emptyStatement();

		expect(soleStatement(blockStatement([statement]))).toBe(statement);
	});

	it.each([
		["an empty block", []],
		["a block with two statements", [emptyStatement(), emptyStatement()]]
	])("returns null for %s", (_, body) => {
		expect.assertions(1);

		expect(soleStatement(blockStatement(body))).toBeNull();
	});
});
