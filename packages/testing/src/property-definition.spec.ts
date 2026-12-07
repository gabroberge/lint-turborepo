import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { propertyDefinition } from "./property-definition";

describe(propertyDefinition, () => {
	it("builds a plain instance field by default", () => {
		expect.assertions(1);

		const key = identifier("field");

		expect(propertyDefinition(key)).toStrictEqual({
			accessibility: null,
			computed: false,
			declare: false,
			decorators: [],
			definite: false,
			key,
			optional: false,
			override: false,
			readonly: false,
			static: false,
			type: "PropertyDefinition",
			typeAnnotation: null,
			value: null
		});
	});

	it("applies the overrides", () => {
		expect.assertions(2);

		const field = propertyDefinition(identifier("field"), { accessibility: "protected", readonly: true });

		expect(field.accessibility).toBe("protected");
		expect(field.readonly).toBe(true);
	});
});
