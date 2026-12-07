import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isViSpyOn } from "./is-vi-spy-on";

describe(isViSpyOn, () => {
	it("should recognize vi.spyOn", () => {
		expect.assertions(1);

		expect(isViSpyOn(callExpression(memberExpression(identifier("vi"), identifier("spyOn"))))).toBe(true);
	});

	it("should reject jest.spyOn", () => {
		expect.assertions(1);

		expect(isViSpyOn(callExpression(memberExpression(identifier("jest"), identifier("spyOn"))))).toBe(false);
	});

	it("should reject an optional vi.spyOn", () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("vi"), identifier("spyOn"), { optional: true });

		expect(isViSpyOn(callExpression(callee))).toBe(false);
	});

	it('should reject computed vi["spyOn"]', () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("vi"), identifier("spyOn"), { computed: true });

		expect(isViSpyOn(callExpression(callee))).toBe(false);
	});

	it("should reject a different vi method", () => {
		expect.assertions(1);

		expect(isViSpyOn(callExpression(memberExpression(identifier("vi"), identifier("fn"))))).toBe(false);
	});
});
