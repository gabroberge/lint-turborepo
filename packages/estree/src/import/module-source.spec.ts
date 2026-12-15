import {
	exportAllDeclaration,
	exportNamedDeclaration,
	identifier,
	importDeclaration,
	importExpression,
	stringLiteral,
	templateLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { moduleSource } from "./module-source";

describe(moduleSource, () => {
	describe("string literal source", () => {
		it.each([
			["an import declaration", importDeclaration([], { source: stringLiteral("./module") })],
			["a dynamic import", importExpression(stringLiteral("./module"))],
			["an export all declaration", exportAllDeclaration(stringLiteral("./module"))],
			["a named re-export", exportNamedDeclaration(stringLiteral("./module"))]
		])("returns the specifier of %s", (_, node) => {
			expect.assertions(1);

			expect(moduleSource(node)).toBe("./module");
		});
	});

	describe("no source", () => {
		it("returns null for an export without from", () => {
			expect.assertions(1);

			expect(moduleSource(exportNamedDeclaration())).toBeNull();
		});
	});

	describe("computed source", () => {
		it.each([
			["an identifier", importExpression(identifier("path"))],
			["a template literal", importExpression(templateLiteral("./module", "./module"))]
		])("returns null for a dynamic import of %s", (_, node) => {
			expect.assertions(1);

			expect(moduleSource(node)).toBeNull();
		});
	});
});
