import { identifier, memberExpression, stringLiteral } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { nonComputedMemberName } from "./non-computed-member-name";

const service = identifier("service");

describe(nonComputedMemberName, () => {
	it("should return the name of a dotted property", () => {
		expect.assertions(1);

		expect(nonComputedMemberName(memberExpression(service, identifier("run")))).toBe("run");
	});

	it("should return the name of an optional dotted property", () => {
		expect.assertions(1);

		expect(nonComputedMemberName(memberExpression(service, identifier("run"), { optional: true }))).toBe("run");
	});

	it("should reject a computed string literal", () => {
		expect.assertions(1);

		expect(nonComputedMemberName(memberExpression(service, stringLiteral("run"), { computed: true }))).toBeNull();
	});

	it("should reject a computed identifier", () => {
		expect.assertions(1);

		expect(nonComputedMemberName(memberExpression(service, identifier("run"), { computed: true }))).toBeNull();
	});

	it("should reject a private name", () => {
		expect.assertions(1);

		const property = { name: "run", type: "PrivateIdentifier" } as unknown as ESTree.Expression;

		expect(nonComputedMemberName(memberExpression(service, property))).toBeNull();
	});
});
