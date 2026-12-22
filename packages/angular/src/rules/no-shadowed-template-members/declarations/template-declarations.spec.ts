import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateDeclarations } from "./template-declarations";

/** The names that `template` declares. */
function names(template: string): string[] {
	return templateDeclarations(parseTemplate(template, "component.ts").nodes).map((declaration) => declaration.name);
}

describe(templateDeclarations, () => {
	it("collects from every node, in the order the template writes them", () => {
		expect.assertions(1);

		expect(names("@let a = 1; <p #b></p> @for (c of d; track c) {}")).toStrictEqual(["a", "b", "c"]);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templateDeclarations([])).toStrictEqual([]);
	});
});
