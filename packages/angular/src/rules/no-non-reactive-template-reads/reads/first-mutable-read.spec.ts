import { describe, expect, it } from "vitest";

import type { ComponentContext } from "../../../testing/component-context";
import { componentContext } from "../../../testing/component-context";
import { memberChain } from "../template/member-chain";
import { templateReads } from "../template/template-reads";
import { componentSource } from "../testing/component-source";
import { fixtureDir } from "../testing/fixture-dir";
import { firstMutableRead } from "./first-mutable-read";

/** The name of the first mutable read of the chain of `expression`, interpolated after `prefix`, or `null`. */
function first(expression: string, prefix = ""): string | null {
	const { context } = inlineContext(`${prefix}{{ ${expression} }}`);
	const outermost = templateReads(context.nodes).find(
		(read) => read.sourceSpan.end - read.sourceSpan.start === expression.length
	);
	const chain = memberChain(outermost ?? missing(expression));

	return firstMutableRead(context, chain ?? missing(expression))?.name ?? null;
}

/** The template context of the component of the fixture project, written with `template` inline. */
function inlineContext(template: string): ComponentContext {
	return componentContext(componentSource(`template: \`${template}\``), `${fixtureDir}/component.ts`);
}

function missing(expression: string): never {
	throw new Error(`${expression} is no chain of member reads`);
}

describe(firstMutableRead, { timeout: 60_000 }, () => {
	it.each([
		["a mutable property of the component", "count", "count"],
		["a mutable property of a readonly object", "owner.name", "name"],
		["the first of several mutable properties", "options.nested.open", "nested"],
		["a mutable property of a store", "store.user.name", "user"],
		["a mutable property that holds an observable", "stream$", "stream$"],
		["a mutable property of a library type", "items.length", "length"]
	])("gives %s", (_name, expression, expected) => {
		expect.assertions(1);

		expect(first(expression)).toBe(expected);
	});

	it.each([
		["a readonly property", "limit"],
		["a readonly property of a readonly object", "owner.id"],
		["a property that holds a signal", "counter"],
		["a property that holds a function", "format"],
		["a method", "describe"],
		["an accessor", "total"],
		["an enum member", "Level.High"],
		["a property of a const context", "constants.nested.open"],
		["a property of a Readonly type", "frozen.name"],
		["a readonly property of a library type", "fixed.length"],
		["an input of the component", "label"],
		["an input with an alias", "variant"],
		["a name Angular resolves to nothing", "missing"]
	])("gives null for %s", (_name, expression) => {
		expect.assertions(1);

		expect(first(expression)).toBeNull();
	});

	it("gives null for a chain that starts at a name the template declares", () => {
		expect.assertions(1);

		expect(first("person.name", "@let person = owner; ")).toBeNull();
	});

	it("gives null without a read", () => {
		expect.assertions(1);

		expect(firstMutableRead(inlineContext("").context, [])).toBeNull();
	});
});
