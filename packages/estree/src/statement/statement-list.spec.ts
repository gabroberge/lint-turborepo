import { emptyStatement } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { statementList } from "./statement-list";

const statement = emptyStatement();

describe(statementList, () => {
	it.each(["Program", "BlockStatement", "StaticBlock", "TSModuleBlock"])("returns the body of a %s", (type) => {
		expect.assertions(1);

		const node = { body: [statement], type } as unknown as ESTree.Node;

		expect(statementList(node)).toStrictEqual([statement]);
	});

	it("returns the consequent of a switch case", () => {
		expect.assertions(1);

		const node = { consequent: [statement], test: null, type: "SwitchCase" } as unknown as ESTree.Node;

		expect(statementList(node)).toStrictEqual([statement]);
	});

	it.each(["IfStatement", "ExportNamedDeclaration", "LabeledStatement"])("returns no statements for a %s", (type) => {
		expect.assertions(1);

		const node = { body: statement, consequent: statement, type } as unknown as ESTree.Node;

		expect(statementList(node)).toStrictEqual([]);
	});
});
