import {
	callExpression,
	identifier,
	memberExpression,
	parenthesizedExpression,
	privateIdentifier,
	stringLiteral,
	thisExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { calledName } from "./called-name";

describe(calledName, () => {
	describe("when the callee has a name", () => {
		it("returns the name of a function", () => {
			expect.assertions(1);

			expect(calledName(callExpression(identifier("run")))).toBe("run");
		});

		it("returns the name of a method", () => {
			expect.assertions(1);

			const callee = memberExpression(identifier("service"), identifier("run"));

			expect(calledName(callExpression(callee))).toBe("run");
		});

		it("returns the name of an optional method", () => {
			expect.assertions(1);

			const callee = memberExpression(identifier("service"), identifier("run"), { optional: true });

			expect(calledName(callExpression(callee))).toBe("run");
		});

		it("returns the name of a method called on the result of a call", () => {
			expect.assertions(1);

			const callee = memberExpression(callExpression(identifier("create")), identifier("run"));

			expect(calledName(callExpression(callee))).toBe("run");
		});

		it("reads through the wrappers of the callee", () => {
			expect.assertions(1);

			expect(calledName(callExpression(parenthesizedExpression(identifier("run"))))).toBe("run");
		});
	});

	describe("when the callee has no name", () => {
		it("returns null for a computed method", () => {
			expect.assertions(1);

			const callee = memberExpression(identifier("service"), stringLiteral("run"), { computed: true });

			expect(calledName(callExpression(callee))).toBeNull();
		});

		it("returns null for a private method", () => {
			expect.assertions(1);

			const callee = memberExpression(thisExpression(), privateIdentifier("run"));

			expect(calledName(callExpression(callee))).toBeNull();
		});

		it("returns null for the result of another call", () => {
			expect.assertions(1);

			expect(calledName(callExpression(callExpression(identifier("create"))))).toBeNull();
		});
	});
});
