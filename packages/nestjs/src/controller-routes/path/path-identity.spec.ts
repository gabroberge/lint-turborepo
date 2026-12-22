import { describe, expect, it } from "vitest";

import { pathIdentity } from "./path-identity";

describe(pathIdentity, () => {
	describe("when two paths match the same requests", () => {
		it.each([
			["a leading slash", "/users/active", "users/active"],
			["a trailing slash", "users/active/", "users/active"],
			["a repeated slash", "users//active", "users/active"],
			["the root written as a slash", "/", ""],
			["another parameter name", "users/:id", "users/:userId"],
			["another name of an optional parameter", "users/:id?", "users/:userId?"],
			["another name of a parameter in braces", "users{/:id}", "users{/:userId}"],
			["a quoted parameter name", 'users/:"user-id"', "users/:id"],
			["other names of two parameters in one segment", "flights/:from-:to", "flights/:origin-:destination"],
			["another wildcard name", "files/*splat", "files/*rest"],
			["another name of a wildcard in braces", "files{/*splat}", "files{/*rest}"]
		])("gives them the same identity for %s", (_, left, right) => {
			expect.assertions(1);

			expect(pathIdentity(left)).toBe(pathIdentity(right));
		});
	});

	describe("when two paths match different requests", () => {
		it.each([
			["another literal segment", "users/active", "users/archived"],
			["a parameter against a literal segment", "users/:id", "users/id"],
			["an optional parameter against a required one", "users/:id?", "users/:id"],
			["a parameter against a wildcard", "files/:name", "files/*name"],
			["one more segment", "users/:id", "users/:id/orders"],
			["another letter case", "Users", "users"]
		])("gives them different identities for %s", (_, left, right) => {
			expect.assertions(1);

			expect(pathIdentity(left)).not.toBe(pathIdentity(right));
		});
	});

	describe("when a path has a pattern or an escape", () => {
		it.each([
			["a non-capturing group", "users/:id((?:a|b)+)", "users/:id((?:c|b)+)"],
			["an escaped colon", "users\\:active", "users\\:archived"]
		])("keeps what follows a colon in %s", (_, left, right) => {
			expect.assertions(1);

			expect(pathIdentity(left)).not.toBe(pathIdentity(right));
		});

		it("still drops the slashes around it", () => {
			expect.assertions(1);

			expect(pathIdentity("/users/:id(\\d+)/")).toBe(pathIdentity("users/:id(\\d+)"));
		});
	});
});
