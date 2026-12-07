import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { memberExpression } from "./member-expression";
import { stringLiteral } from "./string-literal";

describe(memberExpression, () => {
	it("builds a non-computed, non-optional member access by default", () => {
		expect.assertions(1);

		const object = identifier("it");
		const property = identifier("each");

		expect(memberExpression(object, property)).toStrictEqual({
			computed: false,
			object,
			optional: false,
			property,
			type: "MemberExpression"
		});
	});

	it("builds a computed member access", () => {
		expect.assertions(1);

		expect(memberExpression(identifier("it"), stringLiteral("each"), { computed: true }).computed).toBe(true);
	});

	it("builds an optional member access", () => {
		expect.assertions(1);

		expect(memberExpression(identifier("vi"), identifier("fn"), { optional: true }).optional).toBe(true);
	});
});
