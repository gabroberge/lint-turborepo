import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { memberNamed } from "../testing/member-named";
import { isSideEffectField } from "./is-side-effect-field";

/** Whether `kept`, declared as `member`, is a field kept for what its initializer starts. */
function isKept(member: string): boolean {
	const context = inlineContext("", member);

	return isSideEffectField(context.checker, memberNamed(context, "kept"));
}

describe(isSideEffectField, { timeout: 60_000 }, () => {
	it.each([
		["an effect", "private readonly kept = effect(() => {});"],
		["a render hook", "private readonly kept = afterNextRender(() => {});"],
		["a subscription", "private readonly kept = interval(1).subscribe();"]
	])("tells a field that keeps %s", (_name, member) => {
		expect.assertions(1);

		expect(isKept(member)).toBe(true);
	});

	it.each([
		["a signal", "private readonly kept = signal(0);"],
		["an observable", "private readonly kept = interval(1);"],
		["a method", "private kept(): void {}"]
	])("does not tell %s", (_name, member) => {
		expect.assertions(1);

		expect(isKept(member)).toBe(false);
	});
});
