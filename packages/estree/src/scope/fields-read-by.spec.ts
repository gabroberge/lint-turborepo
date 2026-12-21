import {
	callExpression,
	identifier,
	memberExpression,
	privateIdentifier,
	propertyDefinition,
	thisExpression
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { fieldsReadBy } from "./fields-read-by";

function field(name: string, ...reads: string[]): ESTree.PropertyDefinition {
	const args = reads.map((read) => memberExpression(thisExpression(), identifier(read)));

	return propertyDefinition(identifier(name), { value: callExpression(identifier("signal"), args) });
}

describe(fieldsReadBy, () => {
	it("gives the fields the initializer reads, in field order", () => {
		expect.assertions(1);

		const total = field("total", "tax", "base");
		const base = field("base");
		const tax = field("tax");

		expect(fieldsReadBy(total, [base, tax, total])).toStrictEqual([base, tax]);
	});

	it("leaves out the reader itself and names outside the fields", () => {
		expect.assertions(1);

		const total = field("total", "total", "config");

		expect(fieldsReadBy(total, [total, field("base")])).toStrictEqual([]);
	});

	it("keeps a private field apart from a public one of the same name", () => {
		expect.assertions(1);

		const reader = propertyDefinition(identifier("total"), {
			value: memberExpression(thisExpression(), privateIdentifier("base"))
		});
		const publicBase = field("base");
		const privateBase = propertyDefinition(privateIdentifier("base"));

		expect(fieldsReadBy(reader, [publicBase, privateBase])).toStrictEqual([privateBase]);
	});

	it("gives nothing for a field without a value", () => {
		expect.assertions(1);

		expect(fieldsReadBy(propertyDefinition(identifier("total")), [field("base")])).toStrictEqual([]);
	});
});
