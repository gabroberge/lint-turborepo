import { sourceFrom } from "@gabroberge/typescript-ast";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typeReferenceAt } from "./type-reference-at";

const text = "class Facade {\n\tconstructor(users: Repository<User>, orders: api.Orders, count: number) {}\n}\n";
const file = sourceFrom(ts, text);

/** The text of the type reference that starts where `needle` does, or `null`. */
function referenceAt(needle: string): string | null {
	return typeReferenceAt(ts, file, text.indexOf(needle))?.getText(file) ?? null;
}

describe(typeReferenceAt, () => {
	describe("when a type reference starts at the offset", () => {
		it("gives the reference with its type arguments", () => {
			expect.assertions(1);

			expect(referenceAt("Repository")).toBe("Repository<User>");
		});

		it("gives the reference a type argument is", () => {
			expect.assertions(1);

			expect(referenceAt("User>")).toBe("User");
		});

		it("gives the reference to a member of a namespace", () => {
			expect.assertions(1);

			expect(referenceAt("api.Orders")).toBe("api.Orders");
		});
	});

	describe("when no type reference starts at the offset", () => {
		it.each([
			["a keyword type", "number"],
			["the inside of a reference", "epository"],
			["a parameter name", "users"]
		])("gives null for %s", (_, needle) => {
			expect.assertions(1);

			expect(referenceAt(needle)).toBeNull();
		});
	});
});
