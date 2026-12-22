import type { PropertyRead, SafePropertyRead } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateMembers } from "../template/template-members";
import { inlineContext } from "../testing/inline-context";
import { memberWrite } from "./member-write";

type Member = PropertyRead | SafePropertyRead;

function isNamed(name: string): (candidate: unknown) => candidate is Member {
	return (candidate): candidate is Member =>
		typeof candidate === "object" && candidate !== null && "name" in candidate && candidate.name === name;
}

/** The write that the member `name`, read or called by `template`, holds, or `null`. */
function writeOf(template: string, name: string): string | null {
	const { context } = inlineContext(template);
	const { calls, reads } = templateMembers(context.nodes);
	const members = [...calls.map((call) => call.receiver), ...reads].filter(isNamed(name));
	const [member] = members;
	if (member === undefined) {
		throw new Error(`${template} does not read ${name}`);
	}

	return memberWrite(context, member);
}

describe(memberWrite, { timeout: 60_000 }, () => {
	it.each([
		["a getter", "{{ label }}", "label", "reads.update(…)"],
		["a method", "{{ markTouched() }}", "markTouched", "touched.set(…)"],
		["a getter that sets a model", "{{ modelWrite }}", "modelWrite", "draft.set(…)"],
		["a getter that sets a linked signal", "{{ linkedWrite }}", "linkedWrite", "linked.set(…)"],
		["a getter of an object the component holds", "{{ store.stale }}", "stale", "total.set(…)"]
	])("gives the write of %s", (_name, template, member, expected) => {
		expect.assertions(1);

		expect(writeOf(template, member)).toBe(expected);
	});

	it.each([
		["a getter that writes no signal", "{{ quiet }}", "quiet"],
		["a method that writes no signal", "{{ describe() }}", "describe"],
		["a getter that writes in nested functions only", "{{ untrackedWrite }}", "untrackedWrite"],
		["a getter that writes in callbacks", "{{ deferredWrite }}", "deferredWrite"],
		["a getter that writes a Map", "{{ mapWrite }}", "mapWrite"],
		["a getter that calls a method that writes", "{{ indirect }}", "indirect"],
		["an async method", "{{ load() }}", "load"],
		["a property that holds a signal", "{{ counter() }}", "counter"],
		["a property that holds a plain value", "{{ count }}", "count"],
		["a name the template declares", "@let total = 1; {{ total }}", "total"],
		["a member Angular resolves to nothing", "{{ missing }}", "missing"]
	])("gives null for %s", (_name, template, member) => {
		expect.assertions(1);

		expect(writeOf(template, member)).toBeNull();
	});
});
