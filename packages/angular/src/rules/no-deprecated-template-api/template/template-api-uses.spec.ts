import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateApiUses } from "./template-api-uses";

describe(templateApiUses, () => {
	it("collects from every node", () => {
		expect.assertions(1);

		const { hosts } = templateApiUses(parseTemplate("<h1></h1><p></p>", "component.ts").nodes);

		expect(hosts).toHaveLength(2);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		const { nodes } = parseTemplate("@for (item of items; track item.id | label) {}", "component.ts");
		const { pipes, reads } = templateApiUses(nodes);

		expect([pipes.map((pipe) => pipe.name), reads.map((read) => read.name)]).toStrictEqual([
			["label"],
			["items", "id", "item"]
		]);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templateApiUses([]).reads).toStrictEqual([]);
	});
});
