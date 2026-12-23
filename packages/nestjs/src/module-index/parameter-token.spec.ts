import ts from "typescript";
import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../module-metadata";
import { readerOf } from "../testing/reader-of";
import { typedCode } from "../testing/typed-code";
import { parameterToken } from "./parameter-token";

const source = typedCode(
	'import { forwardRef, Inject, Optional } from "@nestjs/common";',
	'import { ModuleRef } from "@nestjs/core";',
	'import type { Reflector } from "@nestjs/core";',
	'import * as core from "@nestjs/core";',
	"class Clock {}",
	"interface Options { ttl: number }",
	'const CLOCK = Symbol("clock");',
	"export class Consumer {",
	"	constructor(",
	"		byType: Clock,",
	"		private readonly property: Clock,",
	"		@Optional() optional: Clock,",
	"		packageClass: ModuleRef,",
	"		qualified: core.ModuleRef,",
	"		@Inject(CLOCK) byToken: unknown,",
	'		@Inject("options") byString: Options,',
	"		@Inject(forwardRef(() => Clock)) forwarded: unknown,",
	"		@Inject() bareInject: Clock,",
	"		typeOnly: Reflector,",
	"		anInterface: Options,",
	"		aUnion: Clock | undefined,",
	"		untyped",
	"	) {}",
	"}"
);
const reader = readerOf(source);

/** The token of the constructor parameter `name` of `Consumer`. */
function token(name: string): TokenIdentity {
	const declaration = source.declarationOf("Consumer");
	if (!ts.isClassDeclaration(declaration)) {
		throw new Error("expected a class");
	}

	const parameter = declaration.members
		.find((member) => ts.isConstructorDeclaration(member))
		?.parameters.find((candidate) => candidate.name.getText() === name);
	if (parameter === undefined) {
		throw new Error(`Consumer has no constructor parameter ${name}`);
	}

	return parameterToken(reader, parameter);
}

describe(parameterToken, () => {
	describe("when the type of the parameter names a class", () => {
		it.each(["byType", "property", "optional", "bareInject"])("identifies the class of %s", (name) => {
			expect.assertions(1);

			expect(token(name)).toMatchObject({ kind: "declaration", name: "Clock" });
		});

		it.each(["packageClass", "qualified"])("identifies the class of a package of %s by its import", (name) => {
			expect.assertions(1);

			expect(token(name)).toStrictEqual({ kind: "import", name: "ModuleRef", source: "@nestjs/core" });
		});
	});

	describe("when the parameter has @Inject() with a token", () => {
		it("reads a Symbol() constant", () => {
			expect.assertions(1);

			expect(token("byToken")).toMatchObject({ kind: "declaration", name: "CLOCK" });
		});

		it("reads a string, whatever the type", () => {
			expect.assertions(1);

			expect(token("byString")).toStrictEqual({ kind: "string", value: "options" });
		});

		it("reads what forwardRef forwards to", () => {
			expect.assertions(1);

			expect(token("forwarded")).toMatchObject({ kind: "declaration", name: "Clock" });
		});
	});

	describe("when the type leaves no class at run time", () => {
		it.each([
			["a type-only import", "typeOnly"],
			["an interface", "anInterface"],
			["a union", "aUnion"],
			["no type", "untyped"]
		])("returns unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(token(name)).toStrictEqual({ kind: "unknown" });
		});
	});
});
