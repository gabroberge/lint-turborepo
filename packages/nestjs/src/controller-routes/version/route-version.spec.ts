import {
	arrayExpression,
	identifier,
	spreadElement,
	stringLiteral,
	templateLiteral,
	tsAsExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { routeVersion } from "./route-version";

describe(routeVersion, () => {
	describe("when the version is written as strings", () => {
		it.each([
			["a string literal", stringLiteral("1"), ["1"]],
			["a template literal without expressions", templateLiteral("1", "1"), ["1"]],
			["an array of string literals", arrayExpression([stringLiteral("1"), stringLiteral("2")]), ["1", "2"]],
			["an empty array", arrayExpression([]), []]
		])("resolves %s", (_, argument, values) => {
			expect.assertions(1);

			expect(routeVersion(argument)).toStrictEqual({ kind: "resolved", values });
		});

		it("reads the version behind a transparent wrapper", () => {
			expect.assertions(1);

			expect(routeVersion(tsAsExpression(stringLiteral("1")))).toStrictEqual({ kind: "resolved", values: ["1"] });
		});
	});

	describe("when the version is not written as strings", () => {
		it.each([
			["a name such as VERSION_NEUTRAL", identifier("VERSION_NEUTRAL")],
			["an array that holds a name", arrayExpression([stringLiteral("1"), identifier("VERSION_NEUTRAL")])],
			["an array with a spread", arrayExpression([spreadElement(identifier("versions"))])],
			["a spread argument", spreadElement(identifier("versions"))],
			["a missing argument", undefined]
		])("marks %s unresolved", (_, argument) => {
			expect.assertions(1);

			expect(routeVersion(argument)).toStrictEqual({ kind: "unresolved" });
		});
	});
});
