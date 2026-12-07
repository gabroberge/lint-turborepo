import { arrowFunctionExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { itCall } from "./it-call";

describe(itCall, () => {
	it("builds a titled it call with the callback", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();

		expect(itCall(callback)).toStrictEqual({
			arguments: [{ type: "Literal", value: "test" }, callback],
			callee: { name: "it", type: "Identifier" },
			optional: false,
			type: "CallExpression"
		});
	});

	it("uses an empty arrow callback by default", () => {
		expect.assertions(1);

		expect(itCall().arguments[1]).toStrictEqual(arrowFunctionExpression());
	});
});
