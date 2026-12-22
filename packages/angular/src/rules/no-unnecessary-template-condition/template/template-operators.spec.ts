import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateOperators } from "./template-operators";

describe(templateOperators, () => {
	it("collects from every node", () => {
		expect.assertions(1);

		const { comparisons } = templateOperators(
			parseTemplate("{{ a === 1 }} <p [hidden]='b !== 2'></p>", "component.ts").nodes
		);

		expect(comparisons).toHaveLength(2);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		const { nodes } = parseTemplate("@for (item of items; track item?.id) {}", "component.ts");

		expect(templateOperators(nodes).optionalChains).toHaveLength(1);
	});
});
