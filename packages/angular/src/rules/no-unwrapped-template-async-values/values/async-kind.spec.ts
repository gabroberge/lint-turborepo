import { describe, expect, it } from "vitest";

import { templateUses } from "../template/template-uses";
import { inlineContext } from "../testing/inline-context";
import { asyncKind } from "./async-kind";

/** The kind of the value of the first expression `{{ … }}` of the fixture component's template gives. */
function kindOf(expression: string): ReturnType<typeof asyncKind> {
	const { context } = inlineContext(`{{ ${expression} }}`);
	const [use] = templateUses(context.nodes).uses;

	if (use === undefined) {
		throw new Error(`${expression} is not interpolated`);
	}

	const type = context.typeOf(use.expression);

	if (type === null) {
		throw new Error(`${expression} has no type`);
	}

	return asyncKind(context.checker, type);
}

describe(asyncKind, { timeout: 60_000 }, () => {
	it.each([
		["an observable", "title$", "observable"],
		["a subject", "subject", "observable"],
		["a promise", "saving", "promise"],
		["a promise-like", "thenable", "promise"],
		["a plain value", "count", null],
		["a union with a plain value", "mixed", null],
		["a union of an observable and a promise", "either", null],
		["an untyped value", "anything", null]
	])("tells %s", (_name, expression, expected) => {
		expect.assertions(1);

		expect(kindOf(expression)).toBe(expected);
	});
});
