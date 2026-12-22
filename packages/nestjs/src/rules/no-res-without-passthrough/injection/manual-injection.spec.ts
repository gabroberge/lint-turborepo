import { describe, expect, it } from "vitest";

import { injectionOf } from "../testing/injection-of";
import { manualInjection } from "./manual-injection";

describe(manualInjection, () => {
	describe("when every injection has its passthrough off", () => {
		it("returns the response injection", () => {
			expect.assertions(1);

			const response = injectionOf("Res", "res");

			expect(manualInjection([response])).toBe(response);
		});

		it("returns the response injection rather than next", () => {
			expect.assertions(1);

			const response = injectionOf("Response", "res");

			expect(manualInjection([injectionOf("Next", "next"), response])).toBe(response);
		});

		it("returns the first of several response injections", () => {
			expect.assertions(1);

			const first = injectionOf("Res", "res");

			expect(manualInjection([first, injectionOf("Response", "reply")])).toBe(first);
		});

		it("returns next without a response injection", () => {
			expect.assertions(1);

			const next = injectionOf("Next", "next");

			expect(manualInjection([next])).toBe(next);
		});
	});

	describe("when an injection does not have its passthrough off", () => {
		it.each([
			["on", "on" as const],
			["unknown", "unknown" as const]
		])("returns null for a passthrough that is %s", (_, passthrough) => {
			expect.assertions(1);

			const injections = [injectionOf("Next", "next"), injectionOf("Res", "res", passthrough)];

			expect(manualInjection(injections)).toBeNull();
		});
	});

	describe("when nothing is injected", () => {
		it("returns null", () => {
			expect.assertions(1);

			expect(manualInjection([])).toBeNull();
		});
	});
});
