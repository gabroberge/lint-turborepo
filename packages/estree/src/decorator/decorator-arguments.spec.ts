import { callExpression, identifier, stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { decoratorArguments } from "./decorator-arguments";

describe(decoratorArguments, () => {
	describe("when the expression is a call", () => {
		it("returns the arguments of the call", () => {
			expect.assertions(1);

			const path = stringLiteral("users");

			expect(decoratorArguments(callExpression(identifier("Controller"), [path]))).toStrictEqual([path]);
		});
	});

	describe("when the expression is not a call", () => {
		it("returns no argument", () => {
			expect.assertions(1);

			expect(decoratorArguments(identifier("Controller"))).toStrictEqual([]);
		});
	});
});
