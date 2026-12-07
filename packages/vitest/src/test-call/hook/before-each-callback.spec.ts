import { arrowFunctionExpression, callExpression, identifier } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { beforeEachCallback } from "./before-each-callback";

describe(beforeEachCallback, () => {
	it("should return the setup written on beforeEach", () => {
		expect.assertions(1);

		const setup = arrowFunctionExpression();

		expect(beforeEachCallback(callExpression(identifier("beforeEach"), [setup]))).toBe(setup);
	});

	it("should reject a setup passed by reference", () => {
		expect.assertions(1);

		expect(beforeEachCallback(callExpression(identifier("beforeEach"), [identifier("setup")]))).toBeNull();
	});

	it("should reject another hook", () => {
		expect.assertions(1);

		expect(beforeEachCallback(callExpression(identifier("beforeAll"), [arrowFunctionExpression()]))).toBeNull();
	});
});
