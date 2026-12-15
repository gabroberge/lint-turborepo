import { describe, expect, it } from "vitest";

import type { UserError } from "../error";
import { capturePlaceholders } from "./capture-placeholders";

describe(capturePlaceholders, () => {
	it("records the value of each placeholder", () => {
		expect.assertions(2);

		const placeholders: Record<string, string> = {};

		expect(capturePlaceholders("src/<domain>/feat-<name>", "src/billing/feat-pay", placeholders)).toBe(true);
		expect(placeholders).toStrictEqual({ domain: "billing", name: "pay" });
	});

	it("leaves the placeholders untouched when the path does not match", () => {
		expect.assertions(2);

		const placeholders: Record<string, string> = {};

		expect(capturePlaceholders("lib/<name>", "src/billing", placeholders)).toBe(false);
		expect(placeholders).toStrictEqual({});
	});

	it("rejects a placeholder captured higher up", () => {
		expect.assertions(1);

		expect(() => capturePlaceholders("<domain>", "billing", { domain: "shop" })).toThrow(
			expect.objectContaining({ code: "SH-005" }) as UserError
		);
	});
});
