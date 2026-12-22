import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateCalls } from "../template/template-calls";
import { calleeText } from "./callee-text";

/** The callee text of the first call of `template`. */
function firstCallee(template: string): string | undefined {
	const [call] = templateCalls(parseTemplate(template, "component.ts").nodes);
	if (call === undefined) {
		return undefined;
	}

	return calleeText(template, call);
}

describe(calleeText, () => {
	it.each([
		["a name", "{{ format(1) }}", "format"],
		["a member", "{{ store.count() }}", "store.count"],
		["a safe member", "{{ maybe?.count() }}", "maybe?.count"]
	])("gives the source of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(firstCallee(template)).toBe(expected);
	});
});
