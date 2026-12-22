import { identifier, methodDefinition, propertyDefinition, staticBlock } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isInstanceMethod } from "./is-instance-method";

describe(isInstanceMethod, () => {
	describe("when the member is an instance method", () => {
		it("accepts a plain method", () => {
			expect.assertions(1);

			expect(isInstanceMethod(methodDefinition(identifier("handle")))).toBe(true);
		});

		it("accepts an abstract method", () => {
			expect.assertions(1);

			const member = methodDefinition(identifier("handle"), { type: "TSAbstractMethodDefinition" });

			expect(isInstanceMethod(member)).toBe(true);
		});
	});

	describe("when the member is not an instance method", () => {
		it.each([
			["a static method", methodDefinition(identifier("handle"), { static: true })],
			["a constructor", methodDefinition(identifier("constructor"), { kind: "constructor" })],
			["a getter", methodDefinition(identifier("handle"), { kind: "get" })],
			["a setter", methodDefinition(identifier("handle"), { kind: "set" })],
			["a field", propertyDefinition(identifier("handle"))],
			["a static block", staticBlock()]
		])("rejects %s", (_, member) => {
			expect.assertions(1);

			expect(isInstanceMethod(member)).toBe(false);
		});
	});
});
