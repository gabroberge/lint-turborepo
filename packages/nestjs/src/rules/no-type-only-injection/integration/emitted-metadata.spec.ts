import { describe, expect, it } from "vitest";

import { emittedMetadata } from "../testing/emitted-metadata";

describe("metadata tsc emits for an injected type", () => {
	const metadata = emittedMetadata();

	describe("when the type is imported type-only and no decorator names the token", () => {
		it.each([
			["DeclarationTypeParameter", "[Function]"],
			["InlineTypeParameter", "[Function]"],
			["NamespaceTypeParameter", "[Function]"],
			["GenericTypeParameter", "[Function]"],
			["BareInjectParameter", "[Function]"],
			["OptionalParameter", "[Function]"],
			["BareInjectProperty", "Function"]
		])("emits Function in place of the class for %s", (className, types) => {
			expect.assertions(1);

			expect(metadata[className]).toBe(types);
		});
	});

	describe("when a decorator names the token of a type-only import", () => {
		it.each([["TokenParameter"], ["CustomDecoratorParameter"]])("still emits Function for %s", (className) => {
			expect.assertions(1);

			expect(metadata[className]).toBe("[Function]");
		});
	});

	describe("when the type is imported as a value", () => {
		it("emits the class", () => {
			expect.assertions(1);

			expect(metadata).toMatchObject({ ValueParameter: "[ValueService]" });
		});
	});
});
