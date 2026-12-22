import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { plusFindings } from "./plus-findings";

/** The kind, the type and the poor kinds of each finding for the template `template`, with the text it is written with. */
function found(template: string): unknown[] {
	const { context } = inlineContext(template);

	return plusFindings(context).map(({ kind, poor, span, type }) => ({
		kind,
		operand: template.slice(span.start - offset(template), span.end - offset(template)),
		poor: [...poor].toSorted(),
		type
	}));
}

/** The offset of the template in the component file, where the finding spans start. */
function offset(template: string): number {
	return inlineContext(template).code.indexOf(template);
}

describe(plusFindings, { timeout: 60_000 }, () => {
	it.each([
		["an object", "{{ 'Order: ' + order() }}", "order()", "Order", ["object"]],
		["a value that may be undefined", "{{ 'Due ' + dueDate() }}", "dueDate()", "string | undefined", ["nullish"]],
		["a signal that is not called", "{{ 'Items: ' + count }}", "count", "WritableSignal<number>", ["function"]],
		["a method that is not called", "{{ title + format }}", "format", "() => string", ["function"]],
		["an object on the left", "{{ order() + title }}", "order()", "Order", ["object"]],
		["an array of objects", "{{ 'a' + owners }}", "owners", "Order[]", ["object"]],
		["null", "{{ 'a' + nothing }}", "nothing", "null", ["nullish"]]
	])("finds %s concatenated with a string", (_name, template, operand, type, poor) => {
		expect.assertions(1);

		expect(found(template)).toStrictEqual([{ kind: "poor", operand, poor, type }]);
	});

	it("finds an operand typed any", () => {
		expect.assertions(1);

		expect(found("{{ payload.count + 1 }}")).toStrictEqual([
			{ kind: "any", operand: "payload.count", poor: [], type: "any" }
		]);
	});

	it("finds each operand typed any", () => {
		expect.assertions(1);

		expect(found("{{ payload.a + payload.b }}")).toHaveLength(2);
	});

	it("finds each operand of a chain once", () => {
		expect.assertions(1);

		expect(found("{{ 'a' + order() + dueDate() + title }}")).toStrictEqual([
			{ kind: "poor", operand: "order()", poor: ["object"], type: "Order" },
			{ kind: "poor", operand: "dueDate()", poor: ["nullish"], type: "string | undefined" }
		]);
	});

	it("finds an operand of an event handler", () => {
		expect.assertions(1);

		expect(found('<button (click)="title = title + order()"></button>')).toStrictEqual([
			{ kind: "poor", operand: "order()", poor: ["object"], type: "Order" }
		]);
	});

	it.each([
		["a string and a number", "{{ 'Page ' + page() }}"],
		["a string and a boolean", "{{ 'Open: ' + open }}"],
		["two numbers", "{{ price + tax }}"],
		["two strings", "{{ title + ' ' + subtitle }}"],
		["two bigints", "{{ big + big }}"],
		["a string and a template literal", "{{ title + \\`a\\` }}"],
		["a string and an object with a toString", "{{ 'a' + label }}"],
		["a string and a Date", "{{ 'a' + created }}"],
		["a string and an array of strings", "{{ 'a' + tags }}"],
		["a string and a value cast with $any", "{{ 'a' + $any(order()) }}"],
		["a value cast with $any and a number", "{{ $any(payload) + 1 }}"],
		["an object and a number, which TypeScript rejects", "{{ owner + 1 }}"],
		["a nullable number and a number, which TypeScript rejects", "{{ maybeNumber + 1 }}"],
		["a string and unknown", "{{ title + mystery }}"],
		["a string and a type parameter", "{{ title + generic }}"],
		["a subtraction", "{{ price - tax }}"]
	])("accepts %s", (_name, template) => {
		expect.assertions(1);

		expect(found(template)).toStrictEqual([]);
	});
});
