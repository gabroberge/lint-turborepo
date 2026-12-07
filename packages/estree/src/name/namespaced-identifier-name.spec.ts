import { callExpression, identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { namespacedIdentifierName } from "./namespaced-identifier-name";

interface MemberShape {
	computed?: boolean;
	object: object;
	property: object;
}

function member({ computed = false, object, property }: MemberShape): ESTree.MemberExpression {
	return {
		computed,
		object,
		optional: false,
		property,
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}

describe(namespacedIdentifierName, () => {
	it("returns the name of an identifier", () => {
		expect.assertions(1);

		expect(namespacedIdentifierName(identifier("Logger"))).toBe("Logger");
	});

	it("returns the property name of a single-level member", () => {
		expect.assertions(1);

		expect(namespacedIdentifierName(member({ object: identifier("nest"), property: identifier("Logger") }))).toBe(
			"Logger"
		);
	});

	it.each([
		["a computed member", member({ computed: true, object: identifier("nest"), property: identifier("Logger") })],
		[
			"a deeper member chain",
			member({
				object: member({ object: identifier("a"), property: identifier("b") }),
				property: identifier("Logger")
			})
		],
		[
			"a private name",
			member({ object: identifier("nest"), property: { name: "Logger", type: "PrivateIdentifier" } })
		],
		["a call", callExpression(identifier("Logger"))]
	])("returns null for %s", (_, expression) => {
		expect.assertions(1);

		expect(namespacedIdentifierName(expression)).toBeNull();
	});
});
