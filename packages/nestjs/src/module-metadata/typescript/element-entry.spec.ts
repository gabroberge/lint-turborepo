import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { elementEntry } from "./element-entry";
import type { SourcedEntry } from "./sourced-entry";

const source = typedCode(
	'import { HttpStatus } from "@nestjs/common";',
	'import { APP_GUARD, RouterModule } from "@nestjs/core";',
	"class Clock {}",
	"class ClockModule { static forRoot(): unknown { return {}; } }",
	'const clockProvider = { provide: "clock", useClass: Clock };',
	"const clockModule = ClockModule.forRoot();",
	"const ALIAS = Clock;",
	"declare const enabled: boolean;",
	"export const declaredClass = Clock;",
	"export const wrappedClass = (Clock as unknown);",
	'export const text = "clock";',
	'export const providerObject = { provide: "clock", useValue: 1 };',
	"export const heldProvider = clockProvider;",
	"export const dynamicModule = ClockModule.forRoot();",
	"export const heldDynamicModule = clockModule;",
	"export const packageClass = RouterModule;",
	"export const packageToken = APP_GUARD;",
	"export const packageValue = HttpStatus;",
	"export const heldAlias = ALIAS;",
	"export const conditional = enabled ? Clock : ClockModule;"
);
const reader = readerOf(source);

/** The entry the initializer of `name` is, as an element of a module array. */
function entry(name: string): SourcedEntry {
	return elementEntry(reader, source.initializerOf(name));
}

describe(elementEntry, () => {
	describe("when the element is a class or a token", () => {
		it("reads a class of the project as a reference to its declaration", () => {
			expect.assertions(1);

			expect(entry("declaredClass")).toMatchObject({
				kind: "reference",
				token: { kind: "declaration", name: "Clock" }
			});
		});

		it("reads a string as a reference", () => {
			expect.assertions(1);

			expect(entry("text")).toMatchObject({ kind: "reference", token: { kind: "string", value: "clock" } });
		});

		it.each([
			["a class of a package", "packageClass", "RouterModule"],
			["a string token of a package", "packageToken", "APP_GUARD"]
		])("reads %s as a reference to its import", (_, name, exported) => {
			expect.assertions(1);

			expect(entry(name)).toMatchObject({
				kind: "reference",
				token: { kind: "import", name: exported, source: "@nestjs/core" }
			});
		});
	});

	describe("when the element is or holds a provider object", () => {
		it.each(["providerObject", "heldProvider"])("reads the provider of %s", (name) => {
			expect.assertions(1);

			expect(entry(name)).toMatchObject({ kind: "provider", token: { kind: "string", value: "clock" } });
		});
	});

	describe("when the element is or holds a dynamic module call", () => {
		it.each(["dynamicModule", "heldDynamicModule"])("reads the dynamic module of %s", (name) => {
			expect.assertions(1);

			expect(entry(name)).toMatchObject({
				kind: "dynamic-module",
				method: "forRoot",
				token: { kind: "declaration", name: "ClockModule" }
			});
		});
	});

	describe("when the nature of the element cannot be told", () => {
		it.each([
			["a value of a package that is neither a class nor a token", "packageValue"],
			["a constant holding another name", "heldAlias"],
			["a conditional", "conditional"]
		])("returns unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(entry(name).kind).toBe("unknown");
		});
	});

	describe("the place of the entry", () => {
		it("is the element without its wrappers, in its file", () => {
			expect.assertions(1);

			const wrapped = source.initializerOf("wrappedClass");

			expect(entry("wrappedClass")).toMatchObject({
				file: wrapped.getSourceFile().fileName,
				start: wrapped.getStart() + 1
			});
		});
	});
});
