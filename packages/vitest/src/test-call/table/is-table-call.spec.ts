import {
	arrayExpression,
	callExpression,
	identifier,
	memberExpression,
	numericLiteral,
	stringLiteral,
	taggedTemplateExpression
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isTableCall } from "./is-table-call";

const table = arrayExpression([numericLiteral(1), numericLiteral(2)]);

function access(object: ESTree.Expression, name: string): ESTree.MemberExpression {
	return memberExpression(object, identifier(name));
}

describe(isTableCall, () => {
	describe("when the call takes a table", () => {
		it.each([
			["it.each", access(identifier("it"), "each")],
			["it.for", access(identifier("it"), "for")],
			["test.each", access(identifier("test"), "each")],
			["test.for", access(identifier("test"), "for")],
			["describe.each", access(identifier("describe"), "each")],
			["describe.for", access(identifier("describe"), "for")],
			["it.only.each", access(access(identifier("it"), "only"), "each")],
			["test.concurrent.for", access(access(identifier("test"), "concurrent"), "for")],
			["describe.skip.each", access(access(identifier("describe"), "skip"), "each")],
			[
				"it.skipIf(condition).each",
				access(callExpression(access(identifier("it"), "skipIf"), [identifier("condition")]), "each")
			],
			[
				"describe.runIf(condition).for",
				access(callExpression(access(identifier("describe"), "runIf"), [identifier("condition")]), "for")
			]
		])("returns true for %s", (_, callee) => {
			expect.assertions(1);

			expect(isTableCall(callExpression(callee, [table]))).toBe(true);
		});
	});

	describe("when the call does not take a table", () => {
		it.each([
			["a plain it", identifier("it")],
			["it.skip", access(identifier("it"), "skip")],
			["it.skipIf", access(identifier("it"), "skipIf")],
			["the call that receives the title", callExpression(access(identifier("it"), "each"), [table])],
			["a tagged template table", taggedTemplateExpression(access(identifier("it"), "each"))],
			["a computed each access", memberExpression(identifier("it"), stringLiteral("each"), { computed: true })],
			["an unknown object", access(identifier("cases"), "each")],
			["a non-test method named for", access(identifier("rows"), "for")]
		])("returns false for %s", (_, callee) => {
			expect.assertions(1);

			expect(isTableCall(callExpression(callee, [table]))).toBe(false);
		});
	});
});
