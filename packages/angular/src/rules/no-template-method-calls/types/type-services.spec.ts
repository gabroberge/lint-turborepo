import { identifier, recordingContext, typedSource } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { fixtureDir } from "../testing/fixture-dir";
import { typeServices } from "./type-services";

const { checker } = typedSource("export {};", `${fixtureDir}/type-services.ts`);
const program = { getTypeChecker: () => checker } as unknown as ts.Program;

describe(typeServices, () => {
	describe("with typed linting", () => {
		const esNode = identifier("total");
		const tsNode = {} as ts.Node;
		const nodes = new Map<ESTree.Node, ts.Node>([[esNode, tsNode]]);
		const services = typeServices(
			recordingContext({ parserServices: { esTreeNodeToTSNodeMap: nodes, program } }).context
		);

		it("gives the program's type checker", () => {
			expect.assertions(1);

			expect(services.checker).toBe(checker);
		});

		it("maps an ESTree node to its TypeScript node", () => {
			expect.assertions(1);

			expect(services.tsNode(esNode)).toBe(tsNode);
		});
	});

	it.each([
		["no parser services, as under Oxlint", {}],
		["parser services without a program, as without a project", { esTreeNodeToTSNodeMap: new Map(), program: null }]
	])("asks for typed linting with %s", (_name, parserServices) => {
		expect.assertions(1);

		expect(() => typeServices(recordingContext({ parserServices }).context)).toThrow(
			"angular/no-template-method-calls needs type information"
		);
	});
});
