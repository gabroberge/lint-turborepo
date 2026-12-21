import {
	callExpression,
	classExpression,
	identifier,
	memberExpression,
	methodDefinition,
	propertyDefinition,
	stringLiteral,
	superNode,
	thisExpression,
	withParents
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { readsInstanceByName } from "./reads-instance-by-name";

const thisMember = (name: string): ESTree.MemberExpression => memberExpression(thisExpression(), identifier(name));

/** The `amount` signal of a class that also has a `source` signal, a `double()` method and a `twice` getter. */
function amountInitializedWith(initial: ESTree.Expression): ESTree.PropertyDefinition {
	const amount = propertyDefinition(identifier("amount"), { value: callExpression(identifier("signal"), [initial]) });

	withParents(
		classExpression([
			propertyDefinition(identifier("source"), { value: callExpression(identifier("signal")) }),
			amount,
			methodDefinition(identifier("double")),
			methodDefinition(identifier("twice"), { kind: "get" })
		])
	);

	return amount;
}

describe(readsInstanceByName, () => {
	it.each([
		["a call of a signal field", callExpression(thisMember("source"))],
		["a read of another member", memberExpression(thisMember("config"), identifier("zoom"))],
		["a method passed without a call", thisMember("double")],
		["no instance at all", identifier("initial")]
	])("accepts %s", (_case, initial) => {
		expect.assertions(1);

		expect(readsInstanceByName(amountInitializedWith(initial))).toBe(true);
	});

	it.each([
		["a call of a method", callExpression(thisMember("double"))],
		["a read of an accessor", thisMember("twice")],
		["the instance on its own", callExpression(identifier("initialFor"), [thisExpression()])],
		["a computed key", memberExpression(thisExpression(), stringLiteral("source"), { computed: true })],
		["super", memberExpression(superNode(), identifier("initial"))]
	])("rejects %s", (_case, initial) => {
		expect.assertions(1);

		expect(readsInstanceByName(amountInitializedWith(initial))).toBe(false);
	});
});
