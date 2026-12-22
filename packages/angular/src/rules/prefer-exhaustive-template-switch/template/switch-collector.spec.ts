import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { SwitchCollector } from "./switch-collector";

describe(SwitchCollector, () => {
	it("collects the switches it visits, the outer one before the one it contains", () => {
		expect.assertions(1);

		const collector = new SwitchCollector();
		const template = "@switch (a) { @case (1) { @switch (b) { @case (2) {} } } }";
		const { nodes } = parseTemplate(template, "t.html");

		for (const node of nodes) {
			collector.visit(node);
		}

		expect(
			collector.blocks.map((block) =>
				template.slice(block.expression.sourceSpan.start, block.expression.sourceSpan.end)
			)
		).toStrictEqual(["a", "b"]);
	});
});
