import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateMembers } from "./template-members";

describe(templateMembers, () => {
	it("collects the members of the nodes, and of the track expression of a @for", () => {
		expect.assertions(1);

		const { nodes } = parseTemplate(
			"@for (item of items; track identify(item)) { {{ item.name }} }",
			"component.ts"
		);

		expect(templateMembers(nodes).reads.map((read) => read.name)).toStrictEqual(["items", "name", "item", "item"]);
	});

	it("collects the calls of the track expression of a @for", () => {
		expect.assertions(1);

		const { nodes } = parseTemplate("@for (item of items; track identify(item)) {}", "component.ts");

		expect(templateMembers(nodes).calls).toHaveLength(1);
	});
});
