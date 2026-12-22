import { Binary } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { parsedExpression } from "./parsed-expression";

describe(parsedExpression, () => {
	it("gives the parsed expression, and the text it is written with", () => {
		expect.assertions(2);

		const { ast, textOf } = parsedExpression("a + b");

		expect(ast).toBeInstanceOf(Binary);
		expect(textOf(ast)).toBe("a + b");
	});
});
