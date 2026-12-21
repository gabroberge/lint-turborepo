import {
	functionExpression,
	identifier,
	numericLiteral,
	objectExpression,
	parenthesizedExpression,
	property,
	spreadElement,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { staticProperties } from "./static-properties";

describe(staticProperties, () => {
	it("should pair each property's static key with its value, in order", () => {
		expect.assertions(1);

		const template = stringLiteral("<p></p>");
		const host = objectExpression();

		expect(
			staticProperties(
				objectExpression([property(identifier("template"), template), property(stringLiteral("host"), host)])
			)
		).toStrictEqual([
			{ key: "template", value: template },
			{ key: "host", value: host }
		]);
	});

	it("should keep a value as written, wrappers included", () => {
		expect.assertions(1);

		const value = parenthesizedExpression(stringLiteral("a"));

		expect(staticProperties(objectExpression([property(identifier("key"), value)]))).toStrictEqual([
			{ key: "key", value }
		]);
	});

	it.each([
		["a spread", spreadElement(identifier("base"))],
		["a computed key", property(identifier("key"), stringLiteral("a"), { computed: true })],
		["a key that is not static", property(numericLiteral(1), stringLiteral("a"))],
		["a method", property(identifier("key"), functionExpression(), { method: true })],
		["a getter", property(identifier("key"), functionExpression(), { kind: "get" })]
	])("should skip %s", (_name, skipped) => {
		expect.assertions(1);

		expect(staticProperties(objectExpression([skipped]))).toStrictEqual([]);
	});
});
