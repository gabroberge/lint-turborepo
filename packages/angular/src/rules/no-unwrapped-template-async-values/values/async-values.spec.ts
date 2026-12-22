import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { asyncValues } from "./async-values";

/** The positions and types of the async values of the fixture component's template. */
function found(template: string): string[] {
	return asyncValues(inlineContext(template).context).map((value) => `${value.position}:${value.type}`);
}

describe(asyncValues, { timeout: 60_000 }, () => {
	it("gives the values used by the template, then the bindings of elements", () => {
		expect.assertions(1);

		expect(found('<p [class.a]="saving">{{ title$ }}</p>')).toStrictEqual([
			"interpolation:Observable<string>",
			"binding:Promise<boolean>"
		]);
	});

	it("judges the right operand of an && or an ||, the left one being a condition", () => {
		expect.assertions(1);

		expect(found("{{ count && busy$ }}")).toStrictEqual(["interpolation:Observable<boolean>"]);
	});

	it("does not judge a nullable stream used as a condition", () => {
		expect.assertions(1);

		expect(found("@if (maybeOrders$) {}")).toStrictEqual([]);
	});

	it("judges a nullable stream used as an operand", () => {
		expect.assertions(1);

		expect(found("{{ maybeOrders$ }}")).toStrictEqual(["interpolation:Observable<Order[]> | undefined"]);
	});
});
