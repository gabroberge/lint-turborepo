import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	classExpression,
	expressionStatement,
	functionExpression,
	identifier,
	memberExpression,
	superNode,
	thisExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { instanceReferences } from "./instance-references";

describe(instanceReferences, () => {
	it("collects this and super, including inside an arrow function", () => {
		expect.assertions(1);

		const self = thisExpression();
		const parent = superNode();
		const node = callExpression(identifier("combine"), [
			arrowFunctionExpression(memberExpression(self, identifier("items"))),
			memberExpression(parent, identifier("initial"))
		]);

		expect(instanceReferences(node)).toStrictEqual([self, parent]);
	});

	it("leaves out a nested function and class body, which bind their own this", () => {
		expect.assertions(1);

		const node = callExpression(identifier("combine"), [
			functionExpression(blockStatement([expressionStatement(thisExpression())])),
			classExpression([])
		]);

		expect(instanceReferences(node)).toStrictEqual([]);
	});

	it("looks inside the function it is given", () => {
		expect.assertions(1);

		const self = thisExpression();

		expect(instanceReferences(functionExpression(blockStatement([expressionStatement(self)])))).toStrictEqual([
			self
		]);
	});
});
