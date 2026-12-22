import { PropertyRead, SafePropertyRead } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateMembers } from "../template/template-members";
import { inlineContext } from "../testing/inline-context";
import { directWrite } from "./direct-write";

/** The write that the first call of `template` is, or `null`. Throws when the call is not of a member. */
function writeOf(template: string): string | null {
	const { context } = inlineContext(template);
	const [call] = templateMembers(context.nodes).calls;
	if (!(call?.receiver instanceof PropertyRead || call?.receiver instanceof SafePropertyRead)) {
		throw new Error(`${template} has no call of a member`);
	}

	return directWrite(context, call.receiver);
}

describe(directWrite, { timeout: 60_000 }, () => {
	it.each([
		["the set of a signal", "{{ counter.set(1) }}", "counter.set(…)"],
		["the update of a signal", "{{ counter.update((value) => value + 1) }}", "counter.update(…)"],
		["the set of a signal read through this", "{{ this.counter.set(1) }}", "counter.set(…)"],
		["the set of a signal of a store", "{{ store.total.set(1) }}", "total.set(…)"],
		["the set of a model", '{{ draft.set("a") }}', "draft.set(…)"],
		["the set of a linked signal", "{{ linked.set(1) }}", "linked.set(…)"],
		["the set of a signal read with a safe navigation", "{{ counter?.set(1) }}", "counter.set(…)"],
		["the set of a signal that a call gives", "{{ pick().set(1) }}", "….set(…)"]
	])("gives %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(writeOf(template)).toBe(expected);
	});

	it.each([
		["the set of a Map", "{{ cache.set('a', 1) }}"],
		["the set of a type that is not a signal", "{{ count.toFixed(1) }}"],
		["the read of a signal", "{{ counter.asReadonly() }}"],
		["a method of the component", "{{ markTouched() }}"],
		["a member Angular resolves to nothing", "{{ missing.set(1) }}"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(writeOf(template)).toBeNull();
	});
});
