import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { followingStatement } from "./following-statement";

function emptyStatement(): ESTree.Statement {
	return { type: "EmptyStatement" } as ESTree.Statement;
}

function withParent(statements: ESTree.Statement[], parent: ESTree.Node): void {
	for (const statement of statements) {
		Object.assign(statement, { parent });
	}
}

describe(followingStatement, () => {
	it("returns the next statement of a block", () => {
		expect.assertions(1);

		const first = emptyStatement();
		const second = emptyStatement();
		withParent([first, second], { body: [first, second], type: "BlockStatement" } as unknown as ESTree.Node);

		expect(followingStatement(first)).toBe(second);
	});

	it("returns the next statement of a switch case", () => {
		expect.assertions(1);

		const first = emptyStatement();
		const second = emptyStatement();
		withParent([first, second], { consequent: [first, second], type: "SwitchCase" } as unknown as ESTree.Node);

		expect(followingStatement(first)).toBe(second);
	});

	it("returns nothing after the last statement", () => {
		expect.assertions(1);

		const last = emptyStatement();
		withParent([last], { body: [last], type: "Program" } as unknown as ESTree.Node);

		expect(followingStatement(last)).toBeUndefined();
	});

	it("returns nothing for a statement that is not in a statement list", () => {
		expect.assertions(1);

		const branch = emptyStatement();
		withParent([branch], { consequent: branch, type: "IfStatement" } as unknown as ESTree.Node);

		expect(followingStatement(branch)).toBeUndefined();
	});
});
