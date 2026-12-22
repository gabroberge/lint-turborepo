import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { AssertionCollector } from "./assertion-collector";

/** The source of each assertion the collector finds in `template`. */
function collected(template: string): string[] {
	const collector = new AssertionCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector.assertions.map((assertion) =>
		template.slice(assertion.sourceSpan.start, assertion.sourceSpan.end)
	);
}

describe(AssertionCollector, () => {
	it("collects an assertion of an interpolation", () => {
		expect.assertions(1);

		expect(collected("{{ user!.name }}")).toStrictEqual(["user!"]);
	});

	it("collects an assertion of a binding", () => {
		expect.assertions(1);

		expect(collected('<p [title]="label!"></p>')).toStrictEqual(["label!"]);
	});

	it("collects the outer assertion before the one it holds", () => {
		expect.assertions(1);

		expect(collected("{{ user!! }}")).toStrictEqual(["user!!", "user!"]);
	});

	it("collects nothing from an expression without an assertion", () => {
		expect.assertions(1);

		expect(collected("{{ !user }}")).toStrictEqual([]);
	});
});
