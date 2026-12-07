import { identifier, memberExpression, parenthesizedExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isSymbolSpeciesKey } from "./is-symbol-species-key";

const symbolSpecies = memberExpression(identifier("Symbol"), identifier("species"));

describe(isSymbolSpeciesKey, () => {
	it("should recognize Symbol.species", () => {
		expect.assertions(1);

		expect(isSymbolSpeciesKey(symbolSpecies)).toBe(true);
	});

	it("should recognize parenthesized Symbol.species", () => {
		expect.assertions(1);

		expect(isSymbolSpeciesKey(parenthesizedExpression(symbolSpecies))).toBe(true);
	});

	it("should reject a different well-known symbol", () => {
		expect.assertions(1);

		expect(isSymbolSpeciesKey(memberExpression(identifier("Symbol"), identifier("iterator")))).toBe(false);
	});

	it("should reject a non-computed species identifier", () => {
		expect.assertions(1);

		expect(isSymbolSpeciesKey(identifier("species"))).toBe(false);
	});

	it("should reject computed Symbol access", () => {
		expect.assertions(1);

		const computed = memberExpression(identifier("Symbol"), identifier("species"), { computed: true });

		expect(isSymbolSpeciesKey(computed)).toBe(false);
	});
});
