import { describe, expect, it } from "vitest";

import { lazy } from "./lazy";

describe(lazy, () => {
	it("computes the value once, on first call", () => {
		expect.assertions(2);

		let calls = 0;
		const value = lazy(() => {
			calls += 1;

			return { calls };
		});

		expect(value()).toBe(value());
		expect(calls).toBe(1);
	});

	it("remembers a thrown error instead of computing again", () => {
		expect.assertions(3);

		let calls = 0;
		const value = lazy((): number => {
			calls += 1;

			throw new Error("broken");
		});

		expect(value).toThrow("broken");
		expect(value).toThrow("broken");
		expect(calls).toBe(1);
	});
});
