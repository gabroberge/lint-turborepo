import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templatePluses } from "./template-pluses";

describe(templatePluses, () => {
	it("collects from every node", () => {
		expect.assertions(1);

		expect(templatePluses(parseTemplate("{{ a + b }}<p>{{ c + d }}</p>", "component.ts").nodes)).toHaveLength(2);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		const { nodes } = parseTemplate("@for (item of items; track item.id + item.name) {}", "component.ts");

		expect(templatePluses(nodes)).toHaveLength(1);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templatePluses([])).toStrictEqual([]);
	});
});
