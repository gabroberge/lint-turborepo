import { describe, expect, it } from "vitest";

import { classExpression } from "./class-expression";
import { identifier } from "./identifier";
import { propertyDefinition } from "./property-definition";

describe(classExpression, () => {
	it("builds an anonymous class with an empty body by default", () => {
		expect.assertions(1);

		expect(classExpression()).toStrictEqual({
			body: { body: [], type: "ClassBody" },
			decorators: [],
			id: null,
			superClass: null,
			type: "ClassExpression"
		});
	});

	it("puts the members in its body", () => {
		expect.assertions(1);

		const member = propertyDefinition(identifier("value"));

		expect(classExpression([member]).body.body).toStrictEqual([member]);
	});
});
