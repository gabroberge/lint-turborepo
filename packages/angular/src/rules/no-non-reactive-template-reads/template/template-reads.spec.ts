import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateReads } from "./template-reads";

/** The names of the reads of `template`, in collecting order. */
function names(template: string): string[] {
	return templateReads(parseTemplate(template, "component.ts").nodes).map((read) => read.name);
}

describe(templateReads, () => {
	it("collects from every node", () => {
		expect.assertions(1);

		expect(names("{{ count }}<p>{{ label }}</p>")).toStrictEqual(["count", "label"]);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		expect(names("@for (item of items; track item.id) {}")).toStrictEqual(["items", "id", "item"]);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templateReads([])).toStrictEqual([]);
	});
});
