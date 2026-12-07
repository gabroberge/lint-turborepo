import { identifier, memberExpression, stringLiteral } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { sameMemberProperty } from "./same-member-property";

const object = identifier("service");

function computed(property: ESTree.Expression): ESTree.MemberExpression {
	return memberExpression(object, property, { computed: true });
}

function dotted(property: ESTree.IdentifierName | ESTree.PrivateIdentifier): ESTree.MemberExpression {
	return memberExpression(object, property as ESTree.IdentifierName);
}

function privateName(name: string): ESTree.PrivateIdentifier {
	return { name, type: "PrivateIdentifier" } as unknown as ESTree.PrivateIdentifier;
}

describe(sameMemberProperty, () => {
	it.each([
		["dotted names", dotted(identifier("run")), dotted(identifier("run"))],
		["private names", dotted(privateName("run")), dotted(privateName("run"))],
		["computed keys", computed(stringLiteral("run")), computed(stringLiteral("run"))]
	])("should match the same %s", (_kind, left, right) => {
		expect.assertions(1);

		expect(sameMemberProperty(left, right)).toBe(true);
	});

	it.each([
		["dotted names", dotted(identifier("run")), dotted(identifier("stop"))],
		["a dotted name and a private name", dotted(identifier("run")), dotted(privateName("run"))],
		["a dotted name and a computed key", dotted(identifier("run")), computed(identifier("run"))],
		["computed keys", computed(identifier("first")), computed(identifier("second"))]
	])("should not match different %s", (_kind, left, right) => {
		expect.assertions(1);

		expect(sameMemberProperty(left, right)).toBe(false);
	});
});
