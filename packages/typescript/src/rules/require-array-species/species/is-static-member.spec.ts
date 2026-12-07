import {
	identifier,
	memberExpression,
	methodDefinition,
	propertyDefinition,
	staticBlock
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isStaticSpeciesMember } from "./is-static-member";

const symbolSpecies = memberExpression(identifier("Symbol"), identifier("species"));

describe(isStaticSpeciesMember, () => {
	it("should recognize a static species getter", () => {
		expect.assertions(1);

		const getter = methodDefinition(symbolSpecies, { computed: true, kind: "get", static: true });

		expect(isStaticSpeciesMember(getter)).toBe(true);
	});

	it("should recognize a static species field", () => {
		expect.assertions(1);

		const field = propertyDefinition(symbolSpecies, { computed: true, static: true });

		expect(isStaticSpeciesMember(field)).toBe(true);
	});

	it("should reject an instance species getter", () => {
		expect.assertions(1);

		const getter = methodDefinition(symbolSpecies, { computed: true, kind: "get" });

		expect(isStaticSpeciesMember(getter)).toBe(false);
	});

	it("should reject a differently named computed member", () => {
		expect.assertions(1);

		const key = memberExpression(identifier("Symbol"), identifier("iterator"));
		const getter = methodDefinition(key, { computed: true, kind: "get", static: true });

		expect(isStaticSpeciesMember(getter)).toBe(false);
	});

	it("should reject a non-computed species identifier", () => {
		expect.assertions(1);

		const getter = methodDefinition(identifier("species"), { kind: "get", static: true });

		expect(isStaticSpeciesMember(getter)).toBe(false);
	});

	it("should reject a static block", () => {
		expect.assertions(1);

		expect(isStaticSpeciesMember(staticBlock())).toBe(false);
	});
});
