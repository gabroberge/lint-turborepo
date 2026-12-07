import { describe, expect, it } from "vitest";

import { callExpression } from "./call-expression";
import { identifier } from "./identifier";

describe(callExpression, () => {
	it("calls the callee without arguments by default", () => {
		expect.assertions(1);

		const callee = identifier("Controller");

		expect(callExpression(callee)).toStrictEqual({
			arguments: [],
			callee,
			optional: false,
			type: "CallExpression"
		});
	});

	it("keeps the arguments", () => {
		expect.assertions(1);

		const argument = identifier("path");

		expect(callExpression(identifier("Get"), [argument]).arguments).toStrictEqual([argument]);
	});
});
