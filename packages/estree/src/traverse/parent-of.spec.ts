import { callExpression, expressionStatement, identifier, withParents } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { parentOf } from "./parent-of";

describe(parentOf, () => {
	it("should return the parent of a node that has one", () => {
		expect.assertions(1);

		const call = callExpression(identifier("run"));
		const statement = withParents(expressionStatement(call));

		expect(parentOf(call)).toBe(statement);
	});

	describe("when the node is a root", () => {
		it("should return null for a parent set to null", () => {
			expect.assertions(1);

			const root = withParents(expressionStatement(identifier("run")));

			expect(parentOf(root)).toBeNull();
		});

		it("should return null for a parent set to undefined", () => {
			expect.assertions(1);

			const root = Object.assign(withParents(expressionStatement(identifier("run"))), { parent: undefined });

			expect(parentOf(root)).toBeNull();
		});

		it("should return null for a node without the property", () => {
			expect.assertions(1);

			expect(parentOf(identifier("run"))).toBeNull();
		});
	});
});
