import { describe, expect, it } from "vitest";

import { importExpression } from "./import-expression";
import { stringLiteral } from "./string-literal";

describe(importExpression, () => {
	it("builds a dynamic import of the source, without options", () => {
		expect.assertions(1);

		const source = stringLiteral("./module");

		expect(importExpression(source)).toStrictEqual({
			options: null,
			phase: null,
			source,
			type: "ImportExpression"
		});
	});
});
