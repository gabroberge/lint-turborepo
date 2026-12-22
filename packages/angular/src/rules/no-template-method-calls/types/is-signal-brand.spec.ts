import { describe, expect, it } from "vitest";

import { stateSource } from "../testing/state-source";
import { isSignalBrand } from "./is-signal-brand";

const { checker, typeOf } = stateSource;

/** Whether each property of a declaration of the state source is a signal brand, by property name. */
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
