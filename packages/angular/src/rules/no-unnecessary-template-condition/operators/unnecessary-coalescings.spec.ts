import { describe, expect, it } from "vitest";

import { templateOperators } from "../template/template-operators";
import { inlineContext } from "../testing/inline-context";
import { unnecessaryCoalescings } from "./unnecessary-coalescings";

/** The unnecessary `??` of `template`, each as the text the component file writes, its kind and the left operand's type. */
function unnecessary(template: string): string[][] {
	const { code, context } = inlineContext(template);

	return unnecessaryCoalescings(context, templateOperators(context.nodes).coalescings).map((finding) => [
		code.slice(finding.span.start, finding.span.end),
		finding.kind,
		finding.data["type"] ?? ""
	]);
}

describe(unnecessaryCoalescings, { timeout: 60_000 }, () => {
	it.each([
		["a string", "{{ settings.name ?? 'Untitled' }}", "settings.name ?? 'Untitled'", "string"],
		["a value narrowed by an @if", "@if (draft) { {{ draft ?? settings }} }", "draft ?? settings", "User"],
		[
			"a template variable narrowed by its @if",
			"@if (draft; as current) { {{ current ?? settings }} }",
			"current ?? settings",
			"User"
		]
	])("gives a ?? on %s, which is never nullish", (_name, template, text, type) => {
		expect.assertions(1);

		expect(unnecessary(template)).toStrictEqual([[text, "unnecessaryNullishCoalescing", type]]);
	});

	it("gives a ?? on a value that is always nullish", () => {
		expect.assertions(1);

		expect(unnecessary("{{ nothing ?? label }}")).toStrictEqual([["nothing ?? label", "alwaysNullish", "null"]]);
	});

	it.each([
		["a nullable value", "{{ draft ?? settings }}"],
		["a safe read of a nullable value", "{{ draft?.name ?? label }}"],
		["a signal read again in an @if on it", "@if (user()) { {{ user() ?? settings }} }"],
		["any", "{{ anything ?? label }}"],
		["unknown", "{{ mystery ?? label }}"]
	])("gives nothing for %s", (_name, template) => {
		expect.assertions(1);

		expect(unnecessary(template)).toStrictEqual([]);
	});
});
