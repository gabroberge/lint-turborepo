import { arrowFunctionExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { describeCall } from "./describe-call";

describe(describeCall, () => {
	it("builds a titled describe call with the callback", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();

		expect(describeCall(callback)).toStrictEqual({
			arguments: [{ type: "Literal", value: "suite" }, callback],
			callee: { name: "describe", type: "Identifier" },
			optional: false,
			type: "CallExpression"
		});
	});

	it("uses an empty arrow callback by default", () => {
		expect.assertions(1);

		expect(describeCall().arguments[1]).toStrictEqual(arrowFunctionExpression());
	});
});
