import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { namespacedIdentifierName } from "./namespaced-identifier-name";

describe(namespacedIdentifierName, () => {
	it("returns the name of an identifier", () => {
		expect.assertions(1);

		expect(namespacedIdentifierName(identifier("Logger"))).toBe("Logger");
	});

	it("returns the property name of a single-level member", () => {
		expect.assertions(1);

		expect(namespacedIdentifierName(memberExpression(identifier("nest"), identifier("Logger")))).toBe("Logger");
	});

	it.each([
		["a computed member", memberExpression(identifier("nest"), identifier("Logger"), { computed: true })],
		[
			"a deeper member chain",
			memberExpression(memberExpression(identifier("a"), identifier("b")), identifier("Logger"))
		],
		[
			"a private name",
			memberExpression(identifier("nest"), {
				name: "Logger",
				type: "PrivateIdentifier"
			} as unknown as ESTree.Expression)
		],
		["a call", callExpression(identifier("Logger"))]
	])("returns null for %s", (_, expression) => {
		expect.assertions(1);

		expect(namespacedIdentifierName(expression)).toBeNull();
	});
});
