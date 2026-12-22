import { describe, expect, it } from "vitest";

import { hasStrictNullChecks } from "./has-strict-null-checks";

describe(hasStrictNullChecks, () => {
	it.each([
		["strictNullChecks", { strictNullChecks: true }],
		["strict", { strict: true }],
		["strictNullChecks over a disabled strict", { strict: false, strictNullChecks: true }]
	])("tells options that enable %s", (_name, options) => {
		expect.assertions(1);

		expect(hasStrictNullChecks(options)).toBe(true);
	});

	it.each([
		["no option", {}],
		["strictNullChecks disabled", { strictNullChecks: false }],
		["strict disabled", { strict: false }],
		["strictNullChecks disabled under strict", { strict: true, strictNullChecks: false }]
	])("does not tell %s", (_name, options) => {
		expect.assertions(1);

		expect(hasStrictNullChecks(options)).toBe(false);
	});
});
