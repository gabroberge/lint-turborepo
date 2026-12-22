import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { trackExpressions } from "./track-expressions";

/** The text that `template` writes for each `track` expression it collects. */
function tracks(template: string): string[] {
	return trackExpressions(parseTemplate(template, "component.ts").nodes).map((track) =>
		template.slice(track.sourceSpan.start, track.sourceSpan.end)
	);
}

describe(trackExpressions, () => {
	it.each([
		["a @for", "@for (a of as; track a.id) {}", ["a.id"]],
		["each of several @for", "@for (a of as; track a.id) {} @for (b of bs; track b) {}", ["a.id", "b"]],
		["a nested @for", "@for (a of as; track a.id) { @for (b of a.bs; track b.key) {} }", ["a.id", "b.key"]],
		["a @for in an element", "<ul>@for (a of as; track { id: a.id }) {}</ul>", ["{ id: a.id }"]]
	])("collects the expression of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(tracks(template)).toStrictEqual(expected);
	});

	it("gives nothing for a template without a @for", () => {
		expect.assertions(1);

		expect(tracks("@if (open) { <p></p> }")).toStrictEqual([]);
	});
});
