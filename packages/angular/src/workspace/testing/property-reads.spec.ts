import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { propertyReads } from "./property-reads";

/** The names of the property reads of `template`. */
function readNames(template: string): string[] {
	return propertyReads(parseTemplate(template, "card.html").nodes).map((read) => read.name);
}

describe(propertyReads, () => {
	it("gives the reads of every node", () => {
		expect.assertions(1);

		expect(readNames("<h1>{{ title }}</h1><p>{{ label }}</p>")).toStrictEqual(["title", "label"]);
	});

	it("gives a read before the read of its receiver", () => {
		expect.assertions(1);

		expect(readNames("{{ model.name }}")).toStrictEqual(["name", "model"]);
	});

	it("gives the reads of bindings and of nested nodes", () => {
		expect.assertions(1);

		expect(readNames('<div [id]="code">@if (shown) { {{ title }} }</div>')).toStrictEqual([
			"code",
			"shown",
			"title"
		]);
	});

	it("gives nothing for a template that reads no property", () => {
		expect.assertions(1);

		expect(readNames("<p>static</p>")).toStrictEqual([]);
	});
});
