import { callExpression, identifier, memberExpression, parenthesizedExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { rootCallee } from "./root-callee";

describe(rootCallee, () => {
	it("should return an identifier callee", () => {
		expect.assertions(1);

		const service = identifier("service");

		expect(rootCallee(service)).toBe(service);
	});

	it("should walk through a member expression", () => {
		expect.assertions(1);

		const service = identifier("service");

		expect(rootCallee(memberExpression(service, identifier("run")))).toBe(service);
	});

	it("should walk through a nested call", () => {
		expect.assertions(1);

		const service = identifier("service");

		expect(rootCallee(memberExpression(callExpression(service), identifier("run")))).toBe(service);
	});

	it("should unwrap a parenthesized callee", () => {
		expect.assertions(1);

		const service = identifier("service");

		expect(rootCallee(parenthesizedExpression(service))).toBe(service);
	});

	it("should return the object a member is read from, not its property", () => {
		expect.assertions(1);

		const service = identifier("service");

		expect(rootCallee(memberExpression(service, identifier("expect")))).toBe(service);
	});
});
