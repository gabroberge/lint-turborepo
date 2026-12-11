import { describe, expect, it } from "vitest";

import { bindingProperty } from "./binding-property";
import { identifier } from "./identifier";
import { objectPattern } from "./object-pattern";

describe(objectPattern, () => {
	it("builds an empty pattern by default", () => {
		expect.assertions(1);

		expect(objectPattern()).toStrictEqual({ properties: [], type: "ObjectPattern" });
	});

	it("keeps the properties", () => {
		expect.assertions(1);

		const properties = [bindingProperty(identifier("id"), identifier("id"))];

		expect(objectPattern(properties)).toStrictEqual({ properties, type: "ObjectPattern" });
	});
});
