import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { constantConditions } from "./constant-conditions";

/** The constant conditions of `template`, each as the text the component file writes, its kind and its type. */
function constant(template: string): string[][] {
	const { code, context } = inlineContext(template);

	return constantConditions(context).map((finding) => [
		code.slice(finding.span.start, finding.span.end),
		finding.kind,
		finding.data["type"] ?? ""
	]);
}

describe(constantConditions, { timeout: 60_000 }, () => {
	it.each([
		["a boolean signal", "@if (open()) {}"],
		["a nullable object", "@if (draft) {}"],
		["a number", "@if (count) {}"],
		["a nullable number", "@if (total) {}"],
		["a comparison", "@if (mode === 'edit') {}"],
		["a negation", "@if (!draft) {}"],
		["any", "@if (anything) {}"],
		["unknown", "@if (mystery) {}"],
		["a type parameter", "@if (generic) {}"],
		["a signal read again in the block of an @if on it", "@if (user()) { @if (user()) {} }"],
		["an object with an alias", "@if (form(); as current) { {{ current.name }} }"],
		["an object bound to NgIf with an alias", '<p *ngIf="settings as current">{{ current.name }}</p>'],
		["the fallback of an aliased condition", "@if (draft || settings; as current) { {{ current.name }} }"]
	])("gives nothing for a condition on %s", (_name, template) => {
		expect.assertions(1);

		expect(constant(template)).toStrictEqual([]);
	});

	it.each([
		["an object", "@if (settings) {}", "settings", "User"],
		["an array", "{{ items ? 1 : 2 }}", "items", "User[]"],
		["a signal that is not called", "@if (open) {}", "open", "WritableSignal<boolean>"],
		["a value narrowed by an @if", "@if (draft) { {{ draft && draft.name }} }", "draft", "User"],
		["a boolean narrowed to true", "@if (visible) { @if (visible) {} }", "visible", "true"],
		["an object bound to NgIf", '<p *ngIf="settings"></p>', "settings", "User"]
	])("gives a condition on %s as always truthy", (_name, template, text, type) => {
		expect.assertions(1);

		expect(constant(template)).toStrictEqual([[text, "alwaysTruthy", type]]);
	});

	it.each([
		["false", "@if (legacyMode) {}", "legacyMode", "false"],
		["null", "{{ !nothing }}", "nothing", "null"],
		["undefined", "{{ missing || label }}", "missing", "undefined"],
		["null with an alias", "@if (nothing; as current) {}", "nothing", "null"]
	])("gives a condition on %s as always falsy", (_name, template, text, type) => {
		expect.assertions(1);

		expect(constant(template)).toStrictEqual([[text, "alwaysFalsy", type]]);
	});

	it("gives the left operand of an aliased condition, which is a condition of its own", () => {
		expect.assertions(1);

		expect(constant("@if (settings || draft; as current) {}")).toStrictEqual([
			["settings", "alwaysTruthy", "User"]
		]);
	});

	it("gives a template variable by its type where the template reads it", () => {
		expect.assertions(1);

		expect(constant("@if (draft; as current) { {{ current ? 1 : 2 }} }")).toStrictEqual([
			["current", "alwaysTruthy", "User"]
		]);
	});
});
