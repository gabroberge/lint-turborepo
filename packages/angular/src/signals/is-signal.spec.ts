import { lines, typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { isSignal } from "./is-signal";

const { checker, typeOf } = typedSource(
	lines(
		'import type { Signal, WritableSignal } from "@angular/core";',
		'import { computed, input, linkedSignal, model, signal } from "@angular/core";',
		'import { SIGNAL as ANGULAR_SIGNAL } from "@angular/core/primitives/signals";',
		'import { form } from "@angular/forms/signals";',
		"",
		"declare const SIGNAL: unique symbol;",
		"type TitleSignal = Signal<string>;",
		"type StoreSignal = Signal<{ count: number }> & { count: Signal<number> };",
		"",
		'export const title = signal("Orders");',
		"export const total = computed(() => 0);",
		'export const label = input("");',
		"export const code = input.required<string>();",
		"export const quantity = model(0);",
		"export const selected = linkedSignal(() => 0);",
		"export declare const aliasedSignal: TitleSignal;",
		"export declare const storeSignal: StoreSignal;",
		"export declare const eitherSignal: Signal<string> | WritableSignal<number>;",
		"export declare const brandedSignal: (() => string) & { [ANGULAR_SIGNAL]: unknown };",
		"export declare const fakeSignal: (() => string) & { [SIGNAL]: unknown };",
		'export declare const namedLikeBrand: (() => string) & { "__@SIGNAL@99": unknown };',
		"export declare const signalOrFunction: Signal<string> | (() => string);",
		"export const format = (value: number): string => String(value);",
		"export const holder = { name: signal('Ada') };",
		'export const accountForm = form(signal({ email: "" }));'
	),
	fileURLToPath(new URL("signal-source.ts", import.meta.url))
);

describe(isSignal, () => {
	it.each([
		["a signal", "title"],
		["a computed", "total"],
		["an input", "label"],
		["a required input", "code"],
		["a model", "quantity"],
		["a linked signal", "selected"],
		["an alias of a signal type", "aliasedSignal"],
		["a signal with members of its own", "storeSignal"],
		["a union of signals", "eitherSignal"],
		["a type of the application branded with Angular's SIGNAL", "brandedSignal"]
	])("accepts %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isSignal(typeOf(declaration), checker)).toBe(true);
	});

	it.each([
		["a function", "format"],
		["a function branded with another symbol named SIGNAL", "fakeSignal"],
		["a function with a property named as TypeScript names the brand", "namedLikeBrand"],
		["a union of a signal and a function", "signalOrFunction"],
		["an object holding a signal", "holder"],
		["a Signal Forms form", "accountForm"]
	])("rejects %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isSignal(typeOf(declaration), checker)).toBe(false);
	});
});
