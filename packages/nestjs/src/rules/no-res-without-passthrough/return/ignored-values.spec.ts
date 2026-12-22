import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { ignoredValues } from "./ignored-values";

/** The source text of the ignored values of a function with the body `body`, whose listed parameters are `res` and `next`. */
function ignored(...body: string[]): string[] {
	const code = lines("async function findAll(res, next, other) {", ...body, "}");

	return visitCode<string>(code, "users.controller.ts", (context, collect) => ({
		FunctionDeclaration(node) {
			for (const value of ignoredValues(context.sourceCode, node, ["res", "next"])) {
				collect(context.sourceCode.getText(value));
			}
		}
	}));
}

describe(ignoredValues, () => {
	describe("when the function returns a value", () => {
		it.each([
			["a call on another object", "users.findAll()"],
			["a literal", '"value"'],
			["a promise", "Promise.resolve(users)"],
			["the parameter itself", "res"],
			["a member of the parameter", "res.locals"],
			["a call on a parameter that is not listed", "other.send()"],
			["a call that takes the parameter", "send(res)"]
		])("returns %s", (_, value) => {
			expect.assertions(1);

			expect(ignored(`\treturn ${value};`)).toStrictEqual([value]);
		});

		it("returns each value, in source order", () => {
			expect.assertions(1);

			const found = ignored("\tif (cached) {", "\t\treturn cached;", "\t}", "\treturn users.findAll();");

			expect(found).toStrictEqual(["cached", "users.findAll()"]);
		});

		it("returns the value of one branch beside a call on the parameter", () => {
			expect.assertions(1);

			const found = ignored("\tif (cached) {", "\t\treturn cached;", "\t}", "\treturn res.send(users);");

			expect(found).toStrictEqual(["cached"]);
		});

		it("returns a conditional with one branch that is not a call on the parameter", () => {
			expect.assertions(1);

			expect(ignored("\treturn cached ? cached : res.send(users);")).toStrictEqual([
				"cached ? cached : res.send(users)"
			]);
		});
	});

	describe("when the function returns a call that starts from a listed parameter", () => {
		it.each([
			["a method of the parameter", "res.send(users)"],
			["a chain of methods", "res.status(200).json(users)"],
			["a method of a member", "res.raw.end()"],
			["the parameter", "next()"],
			["the parameter with an argument", "next(error)"],
			["an awaited method", "await res.sendFile(path)"],
			["a wrapped call", "(res.send(users) as unknown)"],
			["a conditional between two such calls", "error ? next(error) : res.send(users)"]
		])("leaves out a call of %s", (_, value) => {
			expect.assertions(1);

			expect(ignored(`\treturn ${value};`)).toStrictEqual([]);
		});
	});

	describe("when a closer declaration shadows the parameter", () => {
		it("returns a call on the shadowing name", () => {
			expect.assertions(1);

			const found = ignored("\t{", "\t\tconst res = other;", "\t\treturn res.send(users);", "\t}");

			expect(found).toStrictEqual(["res.send(users)"]);
		});
	});

	describe("when the function returns no value", () => {
		it.each([
			["a bare return", ["\treturn;"]],
			["no return", ["\tres.send(users);"]],
			["a value returned by a nested function", ["\tconst load = () => {", "\t\treturn users;", "\t};"]],
			["a nested arrow with an expression body", ["\tres.send(users.map((user) => user.name));"]]
		])("returns nothing for %s", (_, body) => {
			expect.assertions(1);

			expect(ignored(...body)).toStrictEqual([]);
		});
	});
});
