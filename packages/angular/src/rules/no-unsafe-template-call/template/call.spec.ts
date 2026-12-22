import { PropertyRead } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { parseExpression } from "../../../testing/parse-expression";
import type { CallExpression } from "./call";
import { calleeOf, isCallExpression } from "./call";

describe(isCallExpression, () => {
	it.each([
		["a call", "f()"],
		["a safe call", "f?.()"],
		["a tagged template", "f`text`"]
	])("tells %s", (_name, source) => {
		expect.assertions(1);

		expect(isCallExpression(parseExpression(source))).toBe(true);
	});

	it.each([
		["a member read", "a.b"],
		["a literal", "1"]
	])("does not tell %s", (_name, source) => {
		expect.assertions(1);

		expect(isCallExpression(parseExpression(source))).toBe(false);
	});
});

describe(calleeOf, () => {
	it.each([
		["a call", "f()"],
		["a safe call", "f?.()"],
		["a tagged template", "f`text`"]
	])("gives what %s calls", (_name, source) => {
		expect.assertions(2);

		const call = parseExpression(source) as CallExpression;

		expect(calleeOf(call)).toBeInstanceOf(PropertyRead);
		expect(calleeOf(call)).toMatchObject({ name: "f" });
	});
});
