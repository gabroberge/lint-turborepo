import { describe, expect, it } from "vitest";

import { metadataOf } from "../testing/metadata-of";
import { referenceTo } from "../testing/reference-to";
import { isCompleteDefinition } from "./is-complete-definition";

const READABLE = metadataOf({ providers: [referenceTo("UsersService")] });

describe(isCompleteDefinition, () => {
	describe("when every array and every static method could be read", () => {
		it("returns true", () => {
			expect.assertions(1);

			const definition = { decorator: READABLE, dynamic: [metadataOf()], dynamicResolved: true };

			expect(isCompleteDefinition(definition)).toBe(true);
		});
	});

	describe("when a part of the module could not be read", () => {
		it("returns false for an unknown entry of the decorator", () => {
			expect.assertions(1);

			const decorator = metadataOf({ imports: [{ kind: "unknown" }] });

			expect(isCompleteDefinition({ decorator, dynamic: [], dynamicResolved: true })).toBe(false);
		});

		it("returns false for an unresolved array of a returned object", () => {
			expect.assertions(1);

			const dynamic = [{ ...metadataOf(), exports: { entries: [], resolved: false } }];

			expect(isCompleteDefinition({ decorator: READABLE, dynamic, dynamicResolved: true })).toBe(false);
		});

		it("returns false for a static method that cannot be read", () => {
			expect.assertions(1);

			expect(isCompleteDefinition({ decorator: READABLE, dynamic: [], dynamicResolved: false })).toBe(false);
		});
	});
});
