import type { AST } from "@angular/compiler";
import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { OperatorCollector } from "./operator-collector";

function collect(template: string): OperatorCollector {
	const collector = new OperatorCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector;
}

/** The text `template` writes for each expression. */
function texts(template: string, expressions: readonly AST[]): string[] {
	return expressions.map((expression) => template.slice(expression.sourceSpan.start, expression.sourceSpan.end));
}

describe(OperatorCollector, () => {
	it.each([
		["===", "{{ a === b }}", ["a === b"]],
		["!==", "{{ a !== b }}", ["a !== b"]],
		["==", "{{ a == null }}", ["a == null"]],
		["!=", "{{ a != null }}", ["a != null"]],
		["the comparisons of a condition", "@if (a === 1 || b !== 2) {}", ["a === 1", "b !== 2"]],
		["a comparison of a binding", '<button [disabled]="mode !== 1"></button>', ["mode !== 1"]]
	])("collects a comparison with %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(texts(template, collect(template).comparisons)).toStrictEqual(expected);
	});

	it.each([
		["a relational operator", "{{ a < b }}"],
		["an arithmetic operator", "{{ a + b }}"],
		["&&", "{{ a && b }}"]
	])("collects no comparison from %s", (_name, template) => {
		expect.assertions(1);

		expect(collect(template).comparisons).toStrictEqual([]);
	});

	it("collects the ?? operations", () => {
		expect.assertions(1);

		const template = "{{ (a ?? b) ?? c }}";

		expect(texts(template, collect(template).coalescings)).toStrictEqual(["(a ?? b) ?? c", "a ?? b"]);
	});

	it("collects the safe reads, keyed reads and calls", () => {
		expect.assertions(1);

		const template = "{{ a?.b }} {{ a?.[0] }} {{ f?.() }} {{ a.b }}";

		expect(texts(template, collect(template).optionalChains)).toStrictEqual(["a?.b", "a?.[0]", "f?.()"]);
	});
});
