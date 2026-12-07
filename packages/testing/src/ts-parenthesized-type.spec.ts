import { describe, expect, it } from "vitest";

import { tsParenthesizedType } from "./ts-parenthesized-type";
import { tsTypeReference } from "./ts-type-reference";

describe(tsParenthesizedType, () => {
	it("wraps the type", () => {
		expect.assertions(1);

		const type = tsTypeReference("ResourceRef");

		expect(tsParenthesizedType(type)).toStrictEqual({ type: "TSParenthesizedType", typeAnnotation: type });
	});
});
