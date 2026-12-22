import { describe, expect, it } from "vitest";

import { pathParameters } from "./path-parameters";

describe(pathParameters, () => {
	describe("when the path has no parameter", () => {
		it.each([
			["the root", ""],
			["literal segments", "users/active"],
			["an escaped colon", "users\\:active"]
		])("returns no name for %s", (_, path) => {
			expect.assertions(1);

			expect(pathParameters(path)).toStrictEqual({ names: [], unnamed: false });
		});
	});

	describe("when the path has named parameters", () => {
		it.each([
			["a parameter", "users/:id", ["id"]],
			["a parameter after a leading slash", "/:id", ["id"]],
			["an optional parameter", "users/:id?", ["id"]],
			["a parameter with a pattern", "users/:id(\\d+)", ["id"]],
			["a parameter in braces", "users{/:id}", ["id"]],
			["a quoted name", 'users/:"user-id"', ["user-id"]],
			["a name with a dollar sign and an underscore", "users/:$user_id", ["$user_id"]],
			["several parameters", "orgs/:orgId/users/:id", ["orgId", "id"]],
			["two parameters in one segment", "flights/:from-:to", ["from", "to"]],
			["a parameter before an extension", "files/:name.:ext", ["name", "ext"]]
		])("returns the name of %s", (_, path, names) => {
			expect.assertions(1);

			expect(pathParameters(path)).toStrictEqual({ names, unnamed: false });
		});

		it.each([
			["a non-capturing group", "users/:id((?:a|b)+)"],
			["an escaped parenthesis", "users/:id(\\(:x\\))"]
		])("reads no name from a pattern with %s", (_, path) => {
			expect.assertions(1);

			expect(pathParameters(path)).toStrictEqual({ names: ["id"], unnamed: false });
		});
	});

	describe("when the path has a named wildcard", () => {
		it.each([
			["a wildcard", "files/*splat"],
			["a wildcard in braces", "files{/*splat}"]
		])("returns the name of %s", (_, path) => {
			expect.assertions(1);

			expect(pathParameters(path)).toStrictEqual({ names: ["splat"], unnamed: false });
		});
	});

	describe("when the path has a wildcard without a name", () => {
		it.each([
			["a star", "files/*"],
			["a star between segments", "files/*/meta"],
			["a star after a parameter", "files/:id*"],
			["a pattern segment", "files/(.*)"],
			["a plus segment", "files/+"]
		])("marks %s as unnamed", (_, path) => {
			expect.assertions(1);

			expect(pathParameters(path).unnamed).toBe(true);
		});

		it("keeps the names beside it", () => {
			expect.assertions(1);

			expect(pathParameters(":id/*")).toStrictEqual({ names: ["id"], unnamed: true });
		});
	});
});
