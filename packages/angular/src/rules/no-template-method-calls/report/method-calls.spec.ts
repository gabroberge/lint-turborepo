import { describe, expect, it } from "vitest";

import { callTexts } from "../testing/call-texts";
import { hostTemplate } from "../testing/host-template";
import { methodCalls } from "./method-calls";

/** The text of each method call of `template`, typed against `Host`. */
function methodCallTexts(template: string): string[] {
	const { calls, scope } = hostTemplate(template);

	return callTexts(template, methodCalls({ bound: scope.bound, calls }, scope));
}

describe(methodCalls, () => {
	it("keeps the calls of methods", () => {
		expect.assertions(1);

		expect(methodCallTexts("{{ format(1) }} {{ make().count() }}")).toStrictEqual([
			"format(1)",
			"make().count()",
			"make()"
		]);
	});

	it("drops signal reads and callees of unknown type", () => {
		expect.assertions(1);

		expect(methodCallTexts("{{ title() }} {{ missing() }}")).toStrictEqual([]);
	});

	it("types the names the template declares", () => {
		expect.assertions(1);

		expect(methodCallTexts("@let current = store; {{ current.count() }}")).toStrictEqual(["current.count()"]);
	});
});
