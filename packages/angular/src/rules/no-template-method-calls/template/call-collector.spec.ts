import { parseTemplate, SafeCall } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { callTexts } from "../testing/call-texts";
import { CallCollector } from "./call-collector";

/** The calls a collector gathers from every node of `template`. */
function collected(template: string): CallCollector {
	const collector = new CallCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector;
}

describe(CallCollector, () => {
	it.each([
		["a call, then the call it is made on", "{{ user().greet() }}", ["user().greet()", "user()"]],
		["a call, then the call in its argument", "{{ format(total()) }}", ["format(total())", "total()"]],
		["the calls of nested nodes", '<p [title]="title()">{{ label() }}</p>', ["title()", "label()"]],
		["an @for collection, then its track", "@for (item of items(); track key(item)) {}", ["items()", "key(item)"]]
	])("collects %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(callTexts(template, collected(template).calls)).toStrictEqual(expected);
	});

	it("skips the calls of event bindings", () => {
		expect.assertions(1);

		const template = '<button (click)="save(draft())">{{ label() }}</button>';

		expect(callTexts(template, collected(template).calls)).toStrictEqual(["label()"]);
	});

	it("collects an optional call as a safe call", () => {
		expect.assertions(1);

		expect(collected("{{ callback?.() }}").calls.map((call) => call instanceof SafeCall)).toStrictEqual([true]);
	});
});
