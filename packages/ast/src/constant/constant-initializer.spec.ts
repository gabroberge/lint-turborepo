import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { constantInitializer } from "./constant-initializer";

const source = typed(
	lines(
		'import { versionMajorMinor } from "typescript";',
		'import * as compiler from "typescript";',
		'const PREFIX = "users";',
		'let mutable = "users";',
		"const [first] = [PREFIX];",
		"const settings = { prefix: PREFIX };",
		"class Local {}",
		"declare const ambient: string;",
		"export const constant = PREFIX;",
		"export const imported = versionMajorMinor;",
		"export const member = compiler.versionMajorMinor;",
		"export const reassignable = mutable;",
		"export const destructured = first;",
		"export const property = settings.prefix;",
		"export const declaredClass = Local;",
		"export const withoutInitializer = ambient;"
	)
);

/** The text of the initializer of the constant the initializer of `name` names. */
function initializer(name: string): string | undefined {
	return constantInitializer(ts, source.checker, source.initializerOf(name))?.getText();
}

describe(constantInitializer, () => {
	describe("when the name refers to a const with an initializer", () => {
		it("gives the initializer of a const of the file", () => {
			expect.assertions(1);

			expect(initializer("constant")).toBe('"users"');
		});

		it("gives the initializer of an imported const", () => {
			expect.assertions(1);

			expect(initializer("imported")).toBeTypeOf("string");
		});

		it("gives the initializer of a const read on a namespace import", () => {
			expect.assertions(1);

			expect(initializer("member")).toBeTypeOf("string");
		});
	});

	describe("when the name refers to anything else", () => {
		it.each([
			["a let", "reassignable"],
			["a destructured name", "destructured"],
			["a member of an object", "property"],
			["a class", "declaredClass"],
			["a const without an initializer", "withoutInitializer"]
		])("gives nothing for %s", (_, name) => {
			expect.assertions(1);

			expect(initializer(name)).toBeUndefined();
		});
	});
});
