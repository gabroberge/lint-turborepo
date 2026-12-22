import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { poorSubstitutions } from "./poor-substitutions";

/** The place, the type and the kinds of each poor substitution of a component whose template is `template`. */
function poor(template: string): unknown[] {
	return poorSubstitutions(inlineContext(template).context).map(({ kinds, place, type }) => ({
		kinds: [...kinds].toSorted(),
		place,
		type
	}));
}

describe(poorSubstitutions, { timeout: 60_000 }, () => {
	it.each([
		["an object", "{{ owner }}", "Address", ["object"]],
		["an object in parentheses", "{{ (owner) }}", "Address", ["object"]],
		["an object a signal gives", "{{ address() }}", "Address", ["object"]],
		["a method that is not called", "{{ format }}", "() => string", ["function"]],
		["an array of objects", "{{ owners }}", "Address[]", ["object"]],
		["a promise", "{{ pending }}", "Promise<number>", ["object"]],
		["an object a conditional gives", "{{ open ? owner : title }}", "string | Address", ["object"]],
		["the object an async pipe gives", "{{ orders$ | async }}", "Address[] | null", ["object"]],
		["a union with an object", "{{ textOrOwner }}", "string | Address", ["object"]]
	])("finds %s in an interpolation", (_name, template, type, kinds) => {
		expect.assertions(1);

		expect(poor(template)).toStrictEqual([{ kinds, place: "interpolation", type }]);
	});

	it("judges the type a pipe gives", () => {
		expect.assertions(1);

		expect(poor("{{ owner | json }}")).toStrictEqual([]);
	});

	it.each([
		["a nullable string", "{{ \\`due \\${maybeTitle}\\` }}", "string | undefined", ["nullish"]],
		[
			"an object that may be undefined",
			"{{ \\`due \\${maybeOwner}\\` }}",
			"Address | undefined",
			["nullish", "object"]
		],
		["null", "{{ \\`due \\${nothing}\\` }}", "null", ["nullish"]],
		["a signal that is not called", "{{ \\`due \\${count}\\` }}", "WritableSignal<number>", ["function"]]
	])("finds %s in a template literal", (_name, template, type, kinds) => {
		expect.assertions(1);

		expect(poor(template)).toStrictEqual([{ kinds, place: "template literal", type }]);
	});

	it.each([
		["a string", "{{ title }}"],
		["a number", "{{ total }}"],
		["a boolean", "{{ open }}"],
		["a signal that is called", "{{ count() }}"],
		["a signal that is not called, alone", "{{ count }}"],
		["a nullable string", "{{ maybeTitle }}"],
		["null", "{{ nothing }}"],
		["an object that is nullable", "{{ maybeOwner?.city }}"],
		["a property of an object", "{{ owner.city }}"],
		["a call of a method", "{{ format() }}"],
		["an object with a toString", "{{ label }}"],
		["a Date", "{{ created }}"],
		["an array of strings", "{{ tags }}"],
		["a tuple of primitives", "{{ pair }}"],
		["any", "{{ anything }}"],
		["an object typed any with $any", "{{ $any(owner) }}"],
		["unknown", "{{ mystery }}"],
		["a type parameter without a constraint", "{{ generic }}"],
		["a type parameter with a constraint that stringifies", "{{ bounded }}"],
		["a string in a template literal", "{{ \\`a \\${title} \\${total}\\` }}"],
		["a value of a property binding", '<p [title]="owner"></p>']
	])("accepts %s", (_name, template) => {
		expect.assertions(1);

		expect(poor(template)).toStrictEqual([]);
	});

	it("finds an uncalled signal that is not alone in an interpolation", () => {
		expect.assertions(1);

		expect(poor("{{ open ? count : title }}")).toStrictEqual([
			{ kinds: ["function"], place: "interpolation", type: "string | WritableSignal<number>" }
		]);
	});
});
