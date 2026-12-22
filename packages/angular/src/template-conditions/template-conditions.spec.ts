import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateConditions } from "./template-conditions";

describe(templateConditions, () => {
	it("collects from every node", () => {
		expect.assertions(1);

		const { conditions } = templateConditions(parseTemplate("@if (a) {} @if (b) {}", "component.ts").nodes);

		expect(conditions).toHaveLength(2);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		const { nodes } = parseTemplate("@for (item of items; track item.id || item) {}", "component.ts");

		expect(templateConditions(nodes).conditions).toHaveLength(1);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(2);

		const { conditions, inputs } = templateConditions([]);

		expect(conditions).toStrictEqual([]);
		expect(inputs).toStrictEqual([]);
	});
});
