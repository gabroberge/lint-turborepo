import { stringLiteral, templateLiteral, withRange } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { inlineTemplate } from "./inline-template";

describe(inlineTemplate, () => {
	it("locates the text after the opening quote", () => {
		expect.assertions(1);

		const source = 'template: "{{ title() }}"';
		const node = withRange(stringLiteral("{{ title() }}"), 10, source.length);

		expect(inlineTemplate(node, "{{ title() }}", source)).toStrictEqual({
			kind: "inline",
			node,
			start: 11,
			text: "{{ title() }}"
		});
	});

	it("locates the text of a template literal after its backtick", () => {
		expect.assertions(1);

		const source = "`{{ title() }}`";
		const node = withRange(templateLiteral("{{ title() }}", "{{ title() }}"), 0, source.length);

		expect(inlineTemplate(node, "{{ title() }}", source).start).toBe(1);
	});

	it("gives no offset when an escape sequence shifts the text", () => {
		expect.assertions(1);

		const source = String.raw`"a\nb"`;
		const node = withRange(stringLiteral("a\nb"), 0, source.length);

		expect(inlineTemplate(node, "a\nb", source)).toStrictEqual({ kind: "inline", node, start: null, text: "a\nb" });
	});
});
