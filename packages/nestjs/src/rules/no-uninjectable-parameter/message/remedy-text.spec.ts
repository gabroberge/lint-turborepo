import { describe, expect, it } from "vitest";

import { remedyText } from "./remedy-text";

describe(remedyText, () => {
	describe("when Nest reads the token from the type alone", () => {
		it.each([
			["an interface", { kind: "interface", name: "UsersPort" }],
			["a type that is not a class", { kind: "not-class", type: "number" }],
			["an alias of something that is not a class", { aliased: null, kind: "alias", name: "Users" }]
		] as const)("says to name the token for %s", (_, cause) => {
			expect.assertions(1);

			expect(remedyText(cause, "type")).toBe("Name the token with `@Inject()`.");
		});

		it("offers the class behind an alias first", () => {
			expect.assertions(1);

			const remedy = remedyText({ aliased: "UsersService", kind: "alias", name: "Users" }, "type");

			expect(remedy).toBe("Use `UsersService` as the type, or name the token with `@Inject()`.");
		});

		it("offers to type a site without annotation first", () => {
			expect.assertions(1);

			expect(remedyText({ kind: "missing" }, "type")).toBe(
				"Type it with a class, or name the token with `@Inject()`."
			);
		});
	});

	describe("when Nest reads the token through a bare @Inject()", () => {
		it("says to pass the token", () => {
			expect.assertions(1);

			expect(remedyText({ kind: "interface", name: "UsersPort" }, "inject-type")).toBe(
				"Pass the token to `@Inject()`."
			);
		});

		it("offers the class behind an alias first", () => {
			expect.assertions(1);

			const remedy = remedyText({ aliased: "UsersService", kind: "alias", name: "Users" }, "inject-type");

			expect(remedy).toBe("Use `UsersService` as the type, or pass the token to `@Inject()`.");
		});
	});
});
