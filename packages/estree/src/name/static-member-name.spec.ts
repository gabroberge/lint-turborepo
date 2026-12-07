import { identifier, memberExpression, stringLiteral, templateLiteral } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { staticMemberName } from "./static-member-name";

function member(property: ESTree.Node, computed: boolean): ESTree.MemberExpression {
	return memberExpression(identifier("service"), property as ESTree.Expression, { computed });
}

describe(staticMemberName, () => {
	it("should return the name of a dotted property", () => {
		expect.assertions(1);

		expect(staticMemberName(member(identifier("run"), false))).toBe("run");
	});

	it("should return a computed string literal", () => {
		expect.assertions(1);

		expect(staticMemberName(member(stringLiteral("run"), true))).toBe("run");
	});

	it("should return a computed template without expressions", () => {
		expect.assertions(1);

		expect(staticMemberName(member(templateLiteral("run", "run"), true))).toBe("run");
	});

	it("should reject a computed identifier", () => {
		expect.assertions(1);

		expect(staticMemberName(member(identifier("name"), true))).toBeNull();
	});

	it("should reject a computed template with an expression", () => {
		expect.assertions(1);

		expect(staticMemberName(member(templateLiteral("run", "run", [identifier("kind")]), true))).toBeNull();
	});

	it("should reject a private name", () => {
		expect.assertions(1);

		expect(staticMemberName(member({ name: "run", type: "PrivateIdentifier" } as ESTree.Node, false))).toBeNull();
	});
});
