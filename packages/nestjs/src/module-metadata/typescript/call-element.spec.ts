import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import type { ModuleEntry } from "../model/module-entry";
import { callElement } from "./call-element";

const source = typedCode(
	'import { forwardRef } from "@nestjs/common";',
	'import { RouterModule } from "@nestjs/core";',
	"class DatabaseModule { static forRoot(): unknown { return {}; } }",
	"declare const registry: { build(): unknown };",
	"declare function build(): unknown;",
	"export const declared = DatabaseModule.forRoot();",
	"export const imported = RouterModule.register([]);",
	"export const forwarded = forwardRef(() => DatabaseModule);",
	"export const forwardedUnknown = forwardRef(() => build());",
	"export const plainCall = build();",
	"export const objectMethod = registry.build();",
	'export const computedMethod = DatabaseModule["forRoot"]();'
);
const reader = readerOf(source);

/** The entry the call that initializes `name` is. */
function entry(name: string): ModuleEntry {
	const call = source.initializerOf(name);
	if (!ts.isCallExpression(call)) {
		throw new Error(`${name} is not initialized with a call`);
	}

	return callElement(reader, call);
}

describe(callElement, () => {
	describe("when a method is called on a class", () => {
		it("reads a dynamic module of a class of the project", () => {
			expect.assertions(1);

			expect(entry("declared")).toMatchObject({
				kind: "dynamic-module",
				method: "forRoot",
				token: { kind: "declaration", name: "DatabaseModule" }
			});
		});

		it("reads a dynamic module of a class of a package", () => {
			expect.assertions(1);

			expect(entry("imported")).toStrictEqual({
				kind: "dynamic-module",
				method: "register",
				token: { kind: "import", name: "RouterModule", source: "@nestjs/core" }
			});
		});
	});

	describe("when the call is forwardRef", () => {
		it("reads a forward reference to a known class", () => {
			expect.assertions(1);

			expect(entry("forwarded")).toMatchObject({
				kind: "forward-reference",
				token: { kind: "declaration", name: "DatabaseModule" }
			});
		});

		it("returns unknown when what it forwards to has no identity", () => {
			expect.assertions(1);

			expect(entry("forwardedUnknown")).toStrictEqual({ kind: "unknown" });
		});
	});

	describe("when the call is anything else", () => {
		it.each([
			["a function call", "plainCall"],
			["a method of an object", "objectMethod"],
			["a computed method", "computedMethod"]
		])("returns unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(entry(name)).toStrictEqual({ kind: "unknown" });
		});
	});
});
