import { identifier, memberExpression, stringLiteral, templateLiteral } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { staticMemberName } from "./static-member-name";

const service = identifier("service");

describe(staticMemberName, () => {
	it("should return the name of a dotted property", () => {
		expect.assertions(1);

		expect(staticMemberName(memberExpression(service, identifier("run")))).toBe("run");
	});

	it("should return a computed string literal", () => {
		expect.assertions(1);

		expect(staticMemberName(memberExpression(service, stringLiteral("run"), { computed: true }))).toBe("run");
	});

	it("should return a computed template without expressions", () => {
		expect.assertions(1);

		const property = templateLiteral("run", "run");

		expect(staticMemberName(memberExpression(service, property, { computed: true }))).toBe("run");
	});

	it("should reject a computed identifier", () => {
		expect.assertions(1);

		expect(staticMemberName(memberExpression(service, identifier("name"), { computed: true }))).toBeNull();
	});

	it("should reject a computed template with an expression", () => {
		expect.assertions(1);

		const property = templateLiteral("run", "run", [identifier("kind")]);

		expect(staticMemberName(memberExpression(service, property, { computed: true }))).toBeNull();
	});

	it("should reject a private name", () => {
		expect.assertions(1);

		const property = { name: "run", type: "PrivateIdentifier" } as unknown as ESTree.Expression;

		expect(staticMemberName(memberExpression(service, property))).toBeNull();
	});
});
