import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateSubstitutions } from "./template-substitutions";

describe(templateSubstitutions, () => {
	it("collects from every node", () => {
		expect.assertions(1);

		expect(templateSubstitutions(parseTemplate("{{ a }}<p>{{ b }}</p>", "component.ts").nodes)).toHaveLength(2);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		const { nodes } = parseTemplate("@for (item of items; track `${item.id}`) {}", "component.ts");

		expect(templateSubstitutions(nodes)).toHaveLength(1);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templateSubstitutions([])).toStrictEqual([]);
	});
});
