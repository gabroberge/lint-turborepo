import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { isDomBinding } from "./dom-binding";
import { templateUses } from "./template-uses";

/** Whether each binding of the elements of the fixture component's template is one of the DOM element, in order. */
function domBindings(template: string): boolean[] {
	const { context } = inlineContext(template);

	return templateUses(context.nodes).bindings.map((binding) => isDomBinding(context, binding));
}

describe(isDomBinding, { timeout: 60_000 }, () => {
	it("tells the property, attribute, class and style bindings of an element", () => {
		expect.assertions(1);

		expect(
			domBindings('<p [title]="title" [attr.x]="title" [class.a]="count" [style.width]="count"></p>')
		).toStrictEqual([true, true, true, true]);
	});

	it("does not tell a binding Angular resolves to the input of a component", () => {
		expect.assertions(1);

		expect(domBindings('<app-card [count]="count" [title]="title" />')).toStrictEqual([false, true]);
	});
});
