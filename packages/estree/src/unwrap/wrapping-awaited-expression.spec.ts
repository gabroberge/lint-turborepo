import {
	awaitExpression,
	callExpression,
	expressionStatement,
	identifier,
	memberExpression,
	parenthesizedExpression,
	tsAsExpression,
	unsetRootParent,
	withParents
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { wrappingAwaitedExpression } from "./wrapping-awaited-expression";

describe(wrappingAwaitedExpression, () => {
	describe("when the node is wrapped", () => {
		it("returns the await around the node", () => {
			expect.assertions(1);

			const node = identifier("app");
			const awaited = awaitExpression(node);
			withParents(expressionStatement(awaited));

			expect(wrappingAwaitedExpression(node)).toBe(awaited);
		});

		it("returns the outermost of nested wrappers", () => {
			expect.assertions(1);

			const node = identifier("app");
			const outermost = tsAsExpression(parenthesizedExpression(awaitExpression(node)));
			withParents(expressionStatement(outermost));

			expect(wrappingAwaitedExpression(node)).toBe(outermost);
		});

		it("stops below a member access", () => {
			expect.assertions(1);

			const node = identifier("app");
			const wrapped = parenthesizedExpression(awaitExpression(node));
			withParents(expressionStatement(memberExpression(wrapped, identifier("close"))));

			expect(wrappingAwaitedExpression(node)).toBe(wrapped);
		});
	});

	describe("when nothing wraps the node", () => {
		it("returns the argument of a call", () => {
			expect.assertions(1);

			const node = identifier("app");
			withParents(expressionStatement(callExpression(identifier("close"), [node])));

			expect(wrappingAwaitedExpression(node)).toBe(node);
		});

		it("returns a node without a parent", () => {
			expect.assertions(1);

			const node = withParents(identifier("app"));

			expect(wrappingAwaitedExpression(node)).toBe(node);
		});
	});

	describe("when the root has an undefined parent", () => {
		it("returns the root that wraps the node", () => {
			expect.assertions(1);

			const node = identifier("app");
			const awaited = withParents(awaitExpression(node));
			unsetRootParent(node);

			expect(wrappingAwaitedExpression(node)).toBe(awaited);
		});
	});
});
