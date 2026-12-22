import { lines, typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { isSignalBrand } from "./is-signal-brand";

const { checker, typeOf } = typedSource(
	lines(
		'import type { Signal } from "@angular/core";',
		'import { computed } from "@angular/core";',
		'import { SIGNAL as ANGULAR_SIGNAL } from "@angular/core/primitives/signals";',
		"",
		"declare const SIGNAL: unique symbol;",
		"type StoreSignal = Signal<{ count: number }> & { count: Signal<number> };",
		"",
		"export const total = computed(() => 0);",
		"export declare const storeSignal: StoreSignal;",
		"export declare const brandedSignal: (() => string) & { [ANGULAR_SIGNAL]: unknown };",
		"export declare const fakeSignal: (() => string) & { [SIGNAL]: unknown };",
		'export declare const namedLikeBrand: (() => string) & { "__@SIGNAL@99": unknown };'
	),
	fileURLToPath(new URL("signal-source.ts", import.meta.url))
);

/** Whether each property of a declaration of the source is a signal brand, by property name. */
function brands(declaration: string): boolean[] {
	return checker.getPropertiesOfType(typeOf(declaration)).map((property) => isSignalBrand(property, checker));
}

describe(isSignalBrand, () => {
	it("accepts the property Angular keys by SIGNAL", () => {
		expect.assertions(1);

		expect(brands("total")).toStrictEqual([true]);
	});

	it("accepts a property the application keys by Angular's SIGNAL", () => {
		expect.assertions(1);

		expect(brands("brandedSignal")).toStrictEqual([true]);
	});

	it("rejects a property keyed by another symbol named SIGNAL", () => {
		expect.assertions(1);

		expect(brands("fakeSignal")).toStrictEqual([false]);
	});

	it("rejects a property named as TypeScript names the brand", () => {
		expect.assertions(1);

		expect(brands("namedLikeBrand")).toStrictEqual([false]);
	});

	it("rejects the other properties of a signal", () => {
		expect.assertions(1);

		expect(brands("storeSignal")).toStrictEqual([true, false]);
	});
});
