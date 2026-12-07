import { describe, expect, it } from "vitest";

import { tsTypeAnnotation } from "./ts-type-annotation";
import { tsTypeReference } from "./ts-type-reference";

describe(tsTypeAnnotation, () => {
	it("wraps the type", () => {
		expect.assertions(1);

		const type = tsTypeReference("ResourceRef");

		expect(tsTypeAnnotation(type)).toStrictEqual({ type: "TSTypeAnnotation", typeAnnotation: type });
	});
});
