import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { emittedMetadata } from "../../../testing/nest-runtime/emitted-metadata";
import { fixtureDir } from "../testing/fixture-dir";

describe("metadata tsc emits for an injected type", () => {
	const metadata = emittedMetadata(join(fixtureDir, "forms.ts"));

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
