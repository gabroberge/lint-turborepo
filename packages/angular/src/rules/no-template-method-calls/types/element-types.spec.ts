import { typedSource } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { fixtureDir } from "../testing/fixture-dir";
import { elementTypes } from "./element-types";

const fileName = `${fixtureDir}/element-types.ts`;

describe(elementTypes, () => {
	describe("a program with the DOM library", () => {
		const { checker } = typedSource("export {};", fileName);
		const elementType = elementTypes(checker);

		it.each([
			["input", "HTMLInputElement"],
			["button", "HTMLButtonElement"],
			["div", "HTMLDivElement"]
		])("types <%s> as %s", (tagName, type) => {
			expect.assertions(1);

			const element = elementType(tagName);

			expect(element && checker.typeToString(element)).toBe(type);
		});

		it.each(["app-card", "unknown"])("gives null for <%s>", (tagName) => {
			expect.assertions(1);

			expect(elementType(tagName)).toBeNull();
		});
	});

	it("gives null in a program without the DOM library", () => {
		expect.assertions(1);

		const { checker } = typedSource("export {};", fileName, { lib: ["lib.es2023.d.ts"] });

		expect(elementTypes(checker)("input")).toBeNull();
	});
});
