import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { unstableTracks } from "./unstable-tracks";

function loop(track: string): string {
	return `@for (item of items; track ${track}) {}`;
}

/** The unstable tracks of `template`, each as the text the component file writes, its verdict and its data. */
function unstable(template: string): unknown[][] {
	const { code, context } = inlineContext(template);

	return unstableTracks(context).map((track) => [
		code.slice(track.span.start, track.span.end),
		track.verdict,
		track.data
	]);
}

describe(unstableTracks, { timeout: 60_000 }, () => {
	it.each([
		["a property", "item.id"],
		["a string built from properties", "item.id + '-' + item.sku"],
		["the index", "$index"],
		["the item", "item"],
		["a called function", "trackById($index, item)"],
		["a called method", "keyOf(item)"],
		["a called signal", "item.version()"],
		["a property of a literal", "{ id: item.id }.id"],
		["an element of a record", "ids[item.id]"],
		["any", "anything"],
		["unknown", "mystery"],
		["a type parameter without a constraint", "generic"],
		["a name the component does not declare", "missing"],
		["a number from a ternary", "active ? item.id : $index"]
	])("gives nothing for a track on %s", (_name, track) => {
		expect.assertions(1);

		expect(unstable(loop(track))).toStrictEqual([]);
	});

	it.each([
		["an object literal", "{ id: item.id }", "{ id: item.id }", "object literal"],
		["an array literal", "[item.id, item.sku]", "[item.id, item.sku]", "array literal"],
		["an arrow function", "(x) => x", "(x) => x", "arrow function"],
		["a literal in parentheses", "({ id: item.id })", "{ id: item.id }", "object literal"],
		["a literal in a ternary", "active ? item.id : [item.id]", "[item.id]", "array literal"],
		["a literal after ??", "item.id ?? { id: 0 }", "{ id: 0 }", "object literal"]
	])("gives a new identity for a track on %s", (_name, track, text, kind) => {
		expect.assertions(1);

		expect(unstable(loop(track))).toStrictEqual([[text, "newIdentity", { kind }]]);
	});

	it.each([
		["a function property", "trackById", "(_index: number, item: Item) => number"],
		["a method", "keyOf", "(item: Item) => number"],
		["a signal of the item", "item.version", "WritableSignal<number>"]
	])("gives a constant key for a track on %s", (_name, track, type) => {
		expect.assertions(1);

		expect(unstable(loop(track))).toStrictEqual([[track, "constantKey", { type }]]);
	});

	it("gives a new identity, not a constant key, for a function written in the template", () => {
		expect.assertions(1);

		expect(unstable(loop("(x) => x")).map(([, verdict]) => verdict)).toStrictEqual(["newIdentity"]);
	});

	it("gives the tracks of nested @for in the order of the template", () => {
		expect.assertions(1);

		const template = "@for (item of items; track [item.id]) { @for (other of items; track other.version) {} }";

		expect(unstable(template).map(([text]) => text)).toStrictEqual(["[item.id]", "other.version"]);
	});
});
