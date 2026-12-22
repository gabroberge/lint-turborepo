import { describe, expect, it } from "vitest";

import type { ComponentContext } from "../../../testing/component-context";
import { componentContext } from "../../../testing/component-context";
import { componentSource } from "../testing/component-source";
import { fixtureDir } from "../testing/fixture-dir";
import { nonReactiveReads } from "./non-reactive-reads";

/** The template context of the component of the fixture project, written with `template` inline. */
function inlineContext(template: string): ComponentContext {
	return componentContext(componentSource(`template: \`${template}\``), `${fixtureDir}/component.ts`);
}

/** The non-reactive reads of `template`, each as its path and the text the component file writes at its span. */
function reads(template: string): string[][] {
	const { code, context } = inlineContext(template);

	return nonReactiveReads(context).map((read) => [read.path, code.slice(read.span.start, read.span.end)]);
}

describe(nonReactiveReads, { timeout: 60_000 }, () => {
	it.each([
		["a signal", "{{ title() }}"],
		["a signal input", "{{ size() }}"],
		["a property of the value of a signal", "{{ user().name }}{{ user().tags.length }}"],
		["a signal of a store", "{{ store.count() }}"],
		["a mutable property that holds a signal", "{{ counter() }}"],
		["a mutable property that holds a function", "{{ format(limit) }}"],
		["a readonly property", "{{ limit }}"],
		["a readonly property of a readonly object", "{{ owner.id }}"],
		["an enum member", "{{ Level.High }}"],
		["a property of a const context", "{{ constants.dense }}{{ constants.nested.open }}"],
		["a property of a Readonly type", "{{ frozen.name }}"],
		["the length of a readonly array", "{{ fixed.length }}"],
		["an input of the component", "{{ label }}{{ variant }}"],
		["an accessor", "{{ total }}{{ store.total }}"],
		["a method", "{{ describe() }}"],
		["the value of a pipe", "{{ (user$ | async)?.name }}"],
		["a keyed read", "{{ items[0].name }}"],
		["a @let name", "@let person = user(); {{ person.name }}"],
		["an @if alias", "@if (user(); as person) { {{ person.name }} }"],
		["a @for item and its variables", "@for (item of items; track item.id) { {{ item.name }}{{ $index }} }"],
		["a template reference", "<input #box />{{ box.value }}"],
		["a name Angular resolves to nothing", "{{ missing }}"]
	])("gives nothing for %s", (_name, template) => {
		expect.assertions(1);

		expect(reads(template)).toStrictEqual([]);
	});

	it.each([
		["a mutable property of the component", "{{ count }}", "count", "count"],
		["a mutable property read with this", "{{ this.count }}", "count", "count"],
		["a mutable property that holds an object", "{{ current?.name }}", "current", "current"],
		["a mutable property that holds an observable", "{{ stream$ | async }}", "stream$", "stream$"],
		["a mutable property of a readonly object", "{{ owner.name }}", "owner.name", "name"],
		["a mutable property of an object literal", "{{ options.dense }}", "options.dense", "dense"],
		["a mutable property of a store", "{{ store.user.name }}", "store.user", "user"],
		["the length of a mutable array", "{{ items.length }}", "items.length", "length"],
		["a mutable property behind a non-null assertion", "{{ (owner!).name }}", "owner.name", "name"],
		["a mutable property that a @let reads", "@let total = count; {{ total }}", "count", "count"],
		["a mutable property that an @if reads", "@if (count) {}", "count", "count"],
		["a mutable property that a property binding reads", '<p [title]="count"></p>', "count", "count"],
		["a mutable property that a @for reads to track", "@for (item of items; track count) {}", "count", "count"],
		["a mutable property that an argument reads", "{{ format(count) }}", "count", "count"]
	])("gives %s", (_name, template, path, text) => {
		expect.assertions(1);

		expect(reads(template)).toStrictEqual([[path, text]]);
	});

	it("gives only the first mutable read of a chain", () => {
		expect.assertions(1);

		expect(reads("{{ options.nested.open }}")).toStrictEqual([["options.nested", "nested"]]);
	});

	it("gives each read of a mutable property", () => {
		expect.assertions(1);

		expect(reads("{{ count }}{{ count + limit }}")).toHaveLength(2);
	});

	it("gives nothing for the reads of an event handler", () => {
		expect.assertions(1);

		expect(reads('<button (click)="count = count + 1; save()"></button>')).toStrictEqual([]);
	});
});
