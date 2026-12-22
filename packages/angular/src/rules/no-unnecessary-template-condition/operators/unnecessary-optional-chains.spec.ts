import { describe, expect, it } from "vitest";

import { templateOperators } from "../template/template-operators";
import { inlineContext } from "../testing/inline-context";
import { unnecessaryOptionalChains } from "./unnecessary-optional-chains";

/** The unnecessary optional chains of `template`, each as the text the component file writes and the receiver's type. */
function unnecessary(template: string): string[][] {
	const { code, context } = inlineContext(template);

	return unnecessaryOptionalChains(context, templateOperators(context.nodes).optionalChains).map((finding) => [
		code.slice(finding.span.start, finding.span.end),
		finding.data["type"] ?? ""
	]);
}

describe(unnecessaryOptionalChains, { timeout: 60_000 }, () => {
	it.each([
		["a safe read", "{{ settings?.name }}", "?.name", "User"],
		["a safe keyed read", "{{ items?.[0] }}", "?.[0]", "User[]"],
		["a safe call", "{{ format?.(1) }}", "?.(1)", "(value: number) => string"],
		["a value narrowed by an @if", "@if (draft) { {{ draft?.name }} }", "?.name", "User"],
		["a template variable narrowed by its @if", "@if (draft; as current) { {{ current?.name }} }", "?.name", "User"]
	])("gives %s on a value that is never nullish", (_name, template, text, type) => {
		expect.assertions(1);

		expect(unnecessary(template)).toStrictEqual([[text, type]]);
	});

	it.each([
		["a nullable value", "{{ draft?.name }}"],
		["a nullable function", "{{ maybeFormat?.(1) }}"],
		["a signal read again in an @if on it", "@if (user()) { {{ user()?.name }} }"],
		["the next link of an optional chain", "{{ draft?.name?.length }}"],
		["any", "{{ anything?.name }}"],
		["a type parameter", "{{ generic?.toString() }}"]
	])("gives nothing for %s", (_name, template) => {
		expect.assertions(1);

		expect(unnecessary(template)).toStrictEqual([]);
	});
});
