import { visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { parameterText } from "./parameter-text";

/** The text for the first constructor parameter of a class whose constructor takes `parameters`. */
function text(parameters: string): string | undefined {
	const [found] = visitCode<string>(`class Mailer { constructor(${parameters}) {} }`, "mailer.ts", (_, collect) => ({
		MethodDefinition(node) {
			const [first] = node.value.params;
			if (first !== undefined) {
				collect(parameterText(first));
			}
		}
	}));

	return found;
}

describe(parameterText, () => {
	describe("when the parameter binds one name", () => {
		it.each([
			["a plain parameter", "config: Config"],
			["a parameter property", "private readonly config: Config"],
			["a parameter with a default value", "config = fallback"],
			["a parameter property with a default value", "private config: Config = fallback"],
			["a rest parameter", "...config: Config[]"]
		])("names %s", (_, parameters) => {
			expect.assertions(1);

			expect(text(parameters)).toBe("`config`");
		});
	});

	describe("when the parameter is destructured", () => {
		it.each([
			["an object pattern", "{ config }: Options"],
			["an array pattern", "[config]: Config[]"]
		])("names %s by its position", (_, parameters) => {
			expect.assertions(1);

			expect(text(parameters)).toBe("its first parameter");
		});
	});
});
