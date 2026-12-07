import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { templateLiteral } from "./template-literal";

describe(templateLiteral, () => {
	it("builds a template with one quasi and no expressions by default", () => {
		expect.assertions(1);

		expect(templateLiteral("users", "users")).toStrictEqual({
			expressions: [],
			quasis: [{ tail: true, type: "TemplateElement", value: { cooked: "users", raw: "users" } }],
			type: "TemplateLiteral"
		});
	});

	it("keeps the expressions", () => {
		expect.assertions(1);

		const expression = identifier("id");

		expect(templateLiteral("users", "users", [expression]).expressions).toStrictEqual([expression]);
	});
});
