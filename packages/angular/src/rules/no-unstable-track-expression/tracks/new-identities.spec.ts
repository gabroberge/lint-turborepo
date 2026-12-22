import type { TmplAstForLoopBlock } from "@angular/compiler";
import { parseTemplate, TmplAstForLoopBlock as ForLoopBlock } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { withoutSource } from "../../../workspace";
import { newIdentities } from "./new-identities";

/** The new identities of the `track` expression of the `@for` that `track` is written in, each as its kind and text. */
function identities(track: string): string[][] {
	const template = `@for (a of as; track ${track}) {}`;
	const block = parseTemplate(template, "component.ts").nodes.find(
		(node): node is TmplAstForLoopBlock => node instanceof ForLoopBlock
	);

	if (block?.trackBy === null || block === undefined) {
		throw new Error(`No track expression in ${template}`);
	}

	return newIdentities(withoutSource(block.trackBy)).map((identity) => [
		identity.kind,
		template.slice(identity.span.start, identity.span.end)
	]);
}

describe(newIdentities, () => {
	it.each([
		["an object literal", "{ id: a.id }", [["object literal", "{ id: a.id }"]]],
		["an empty object literal", "{}", [["object literal", "{}"]]],
		["an array literal", "[a.x, a.y]", [["array literal", "[a.x, a.y]"]]],
		["an arrow function", "(x) => x", [["arrow function", "(x) => x"]]],
		["a literal in parentheses", "({ id: a.id })", [["object literal", "{ id: a.id }"]]],
		[
			"a literal in each branch of a ternary",
			"a.ok ? [a.x] : { id: 1 }",
			[
				["array literal", "[a.x]"],
				["object literal", "{ id: 1 }"]
			]
		],
		["a literal in one branch of a ternary", "a.ok ? a.id : [a.x]", [["array literal", "[a.x]"]]],
		["the right operand of &&", "a.ok && { id: 1 }", [["object literal", "{ id: 1 }"]]],
		[
			"either operand of ||",
			"[a.x] || { id: 1 }",
			[
				["array literal", "[a.x]"],
				["object literal", "{ id: 1 }"]
			]
		],
		["either operand of ??", "a.key ?? { id: 1 }", [["object literal", "{ id: 1 }"]]],
		["a literal behind several operators", "a.ok ? (a.key ?? [a.x]) : a.id", [["array literal", "[a.x]"]]]
	])("gives %s", (_name, track, expected) => {
		expect.assertions(1);

		expect(identities(track)).toStrictEqual(expected);
	});

	it.each([
		["a property", "a.id"],
		["the item", "a"],
		["a string concatenation", "a.x + '-' + a.y"],
		["a template literal", "`${a.x}-${a.y}`"],
		["the index", "$index"],
		["a property of a literal", "{ a: a.id }.a"],
		["an element of a literal", "[a.id][0]"],
		["a literal as the key of a read", "ids[a.key]"],
		["a literal as the left operand of &&", "{ id: 1 } && a.id"],
		["a call", "keyOf(a)"],
		["a call with a literal argument", "keyOf({ id: a.id })"],
		["a pipe", "a | key"],
		["a comparison with a literal", "a.id === 1"],
		["a ternary of properties", "a.ok ? a.x : a.y"]
	])("gives nothing for %s", (_name, track) => {
		expect.assertions(1);

		expect(identities(track)).toStrictEqual([]);
	});
});
