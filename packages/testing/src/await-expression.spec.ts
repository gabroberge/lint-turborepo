import { describe, expect, it } from "vitest";

import { awaitExpression } from "./await-expression";
import { identifier } from "./identifier";

describe(awaitExpression, () => {
	it("builds an await of the argument", () => {
		expect.assertions(1);

		const argument = identifier("promise");

		expect(awaitExpression(argument)).toStrictEqual({ argument, type: "AwaitExpression" });
	});
});
