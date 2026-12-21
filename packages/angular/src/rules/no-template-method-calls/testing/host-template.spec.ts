import { describe, expect, it } from "vitest";

import { hostTemplate } from "./host-template";
import { typeText } from "./type-text";

describe(hostTemplate, () => {
	it("collects the calls of the template", () => {
		expect.assertions(1);

		expect(hostTemplate("{{ format() }} {{ make() }}").calls).toHaveLength(2);
	});

	it("types the template against Host", () => {
		expect.assertions(1);

		expect(typeText(hostTemplate("").scope.componentType)).toBe("Host");
	});

	it("types native elements", () => {
		expect.assertions(1);

		expect(typeText(hostTemplate("").scope.elementType("input"))).toBe("HTMLInputElement");
	});
});
