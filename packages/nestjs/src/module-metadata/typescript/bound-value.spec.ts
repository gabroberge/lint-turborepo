import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { boundValue } from "./bound-value";

const source = typedCode(
	'import { Module } from "@nestjs/common";',
	"class Clock {}",
	'const LABEL = "label";',
	'let mutable = "label";',
	"function build(): void {}",
	"const settings = { label: LABEL };",
	"export const declaredClass = Clock;",
	"export const constant = LABEL;",
	"export const external = Module;",
	"export const reassignable = mutable;",
	"export const declaredFunction = build;",
	"export const member = settings.label;",
	"export const call = build();"
);
const reader = readerOf(source);

/** The kind of what the initializer of `name` is bound to. */
function kind(name: string): string {
	return boundValue(reader, source.initializerOf(name)).kind;
}

describe(boundValue, () => {
	describe("when the name is bound in the file", () => {
		it("gives the declaration of a class", () => {
			expect.assertions(1);

			const bound = boundValue(reader, source.initializerOf("declaredClass"));

			expect(bound.kind === "class" && bound.declaration === source.declarationOf("Clock")).toBe(true);
		});

		it("gives the initializer of a const", () => {
			expect.assertions(1);

			const bound = boundValue(reader, source.initializerOf("constant"));

			expect(bound.kind === "constant" && bound.initializer === source.initializerOf("LABEL")).toBe(true);
		});

		it.each([
			["a let", "reassignable"],
			["a function", "declaredFunction"],
			["a member of an object", "member"],
			["a call", "call"]
		])("gives unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(kind(name)).toBe("unknown");
		});
	});

	describe("when the name is bound outside the project", () => {
		it("gives external for a value of a package", () => {
			expect.assertions(1);

			expect(kind("external")).toBe("external");
		});
	});
});
