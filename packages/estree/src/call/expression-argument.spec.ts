import { identifier, spreadElement } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { expressionArgument } from "./expression-argument";

describe(expressionArgument, () => {
	it("should return an expression argument", () => {
		expect.assertions(1);

		const argument = identifier("value");

		expect(expressionArgument(argument)).toBe(argument);
	});

	it("should reject a missing argument", () => {
		expect.assertions(1);

		expect(expressionArgument(undefined)).toBeNull();
	});

	it("should reject a spread argument", () => {
		expect.assertions(1);

		expect(expressionArgument(spreadElement(identifier("values")))).toBeNull();
	});
});
