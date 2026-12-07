import { describe, expect, it } from "vitest";

import { identifier } from "../testing/identifier";
import { methodCall } from "../testing/method-call";
import { isSpyOnCall } from "./is-spy-on-call";

describe(isSpyOnCall, () => {
	it.each(["vi", "jest"])("should accept %s.spyOn", (object) => {
		expect.assertions(1);

		expect(isSpyOnCall(methodCall(identifier(object), "spyOn"))).toBe(true);
	});

	it("should reject vi.fn", () => {
		expect.assertions(1);

		expect(isSpyOnCall(methodCall(identifier("vi"), "fn"))).toBe(false);
	});

	it("should reject spyOn on another object", () => {
		expect.assertions(1);

		expect(isSpyOnCall(methodCall(identifier("sinon"), "spyOn"))).toBe(false);
	});
});
