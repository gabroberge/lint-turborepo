import { PropertyRead } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { parseExpression } from "./parse-expression";

describe(parseExpression, () => {
	it("parses the expression of an interpolation", () => {
		expect.assertions(2);

		const expression = parseExpression("payload.name");

		expect(expression).toBeInstanceOf(PropertyRead);
		expect(expression).toMatchObject({ name: "name" });
	});

	it("throws for source that is no single expression", () => {
		expect.assertions(1);

		expect(() => parseExpression("a }}</p><p>{{ b")).toThrow("is not an expression");
	});
});
