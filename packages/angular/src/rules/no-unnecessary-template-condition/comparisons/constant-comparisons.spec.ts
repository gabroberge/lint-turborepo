import { describe, expect, it } from "vitest";

import { templateOperators } from "../template/template-operators";
import { inlineContext } from "../testing/inline-context";
import { constantComparisons } from "./constant-comparisons";

/** The constant comparisons of `template`, each as the text the component file writes and its result. */
function constant(template: string): string[][] {
	const { code, context } = inlineContext(template);

	return constantComparisons(context, templateOperators(context.nodes).comparisons).map((finding) => [
		code.slice(finding.span.start, finding.span.end),
		finding.data["result"] ?? ""
	]);
}

describe(constantComparisons, { timeout: 60_000 }, () => {
	it.each([
		["=== null on a value never nullish", "@if (form() === null) {}", "form() === null", "false"],
		["!== null on a value never nullish", "@if (form() !== null) {}", "form() !== null", "true"],
		["=== undefined on a value never nullish", "@if (count === undefined) {}", "count === undefined", "false"],
		["!= null on a value never nullish", "@if (settings != null) {}", "settings != null", "true"],
		["== null on a value always nullish", "@if (missing == null) {}", "missing == null", "true"],
		[
			"=== undefined on a value that may be null only",
			"@if (draft === undefined) {}",
			"draft === undefined",
			"false"
		],
		["=== null on undefined", "@if (missing === null) {}", "missing === null", "false"],
		["!== null on a value an @if narrowed", "@if (draft) { {{ draft !== null }} }", "draft !== null", "true"],
		[
			"a literal an @if narrowed to the one it is compared with",
			"@if (mode === 'edit') { <button [disabled]=\"mode !== 'edit'\"></button> }",
			"mode !== 'edit'",
			"false"
		],
		["two equal literals", "{{ 1 === 1 }}", "1 === 1", "true"],
		["a literal property with its value", "{{ legacyMode === false }}", "legacyMode === false", "true"],
		["a read with itself", "{{ label === label }}", "label === label", "true"],
		[
			"a read with itself by !==",
			"{{ settings.name !== settings.name }}",
			"settings.name !== settings.name",
			"false"
		]
	])("gives %s", (_name, template, text, result) => {
		expect.assertions(1);

		expect(constant(template)).toStrictEqual([[text, result]]);
	});

	it.each([
		["!== null on a nullable value", "@if (user() !== null) {}"],
		["!= null on a nullable value", "@if (total != null) {}"],
		["=== undefined on a value that may be undefined", "@if (maybe === undefined) {}"],
		[
			"a signal compared again in an @if on the same comparison",
			"@if (status() === 'idle') { {{ status() !== 'idle' }} }"
		],
		["a union with one of its literals", "@if (mode === 'edit') {}"],
		["a boolean with true", "{{ open() === true }}"],
		["a number with itself, which may be NaN", "{{ count === count }}"],
		["a call with itself", "{{ format(1) === format(1) }}"],
		["any with null", "{{ anything === null }}"],
		["a type parameter with null", "{{ generic === null }}"],
		["a relational comparison", "{{ count < count }}"]
	])("gives nothing for %s", (_name, template) => {
		expect.assertions(1);

		expect(constant(template)).toStrictEqual([]);
	});
});
