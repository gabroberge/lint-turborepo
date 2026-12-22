import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { unnecessaryAssertions } from "./unnecessary-assertions";

/** The assertions of `template` that are unnecessary, as the source they span and the type of their operand. */
function judged(template: string): [string, string][] {
	const { code, context } = inlineContext(template);

	return unnecessaryAssertions(context).map(({ span, type }) => [code.slice(span.start, span.end), type]);
}

describe(unnecessaryAssertions, { timeout: 60_000 }, () => {
	describe("unnecessary assertions", () => {
		it.each([
			["a signal of a non-nullable type", "{{ title()! }}", [["title()!", "string"]]],
			["a property", "{{ owner! }}", [["owner!", "User"]]],
			["an element of an array", "{{ users[0]! }}", [["users[0]!", "User"]]],
			["a property that an `@if` narrows", "@if (draft) { {{ draft!.name }} }", [["draft!", "User"]]],
			["the alias of an `@if`", "@if (user(); as current) { {{ current!.name }} }", [["current!", "User"]]],
			[
				"each assertion of an assertion",
				"{{ owner!! }}",
				[
					["owner!!", "User"],
					["owner!", "User"]
				]
			]
		])("gives %s", (_name, template, expected) => {
			expect.assertions(1);

			expect(judged(template)).toStrictEqual(expected);
		});
	});

	describe("necessary assertions", () => {
		it.each([
			["a nullable property", "{{ draft!.name }}"],
			["a nullable signal read", "{{ user()!.name }}"],
			["a signal read that an `@if` cannot narrow", "@if (user()) { {{ user()!.name }} }"],
			["an optional property", "{{ text! }}"],
			["an input that is optional", "{{ maybeCount()! }}"],
			["a safe navigation", "{{ draft?.name! }}"],
			["a value typed any", "{{ anything! }}"],
			["a value typed unknown", "{{ mystery! }}"],
			["a value of a type parameter", "{{ generic! }}"],
			["a value of a type parameter that may be nullish", "{{ bounded! }}"],
			["a value of a type parameter constrained to a non-nullable type", "{{ nonNullable! }}"],
			["a value that $any types as any", "{{ $any(owner)! }}"]
		])("gives nothing for %s", (_name, template) => {
			expect.assertions(1);

			expect(judged(template)).toStrictEqual([]);
		});
	});

	it("gives nothing for the operand of an assertion that Angular gives no type", () => {
		expect.assertions(1);

		expect(judged("{{ missing! }}")).toStrictEqual([]);
	});
});
