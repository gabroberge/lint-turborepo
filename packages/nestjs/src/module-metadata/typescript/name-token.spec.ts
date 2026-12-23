import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import type { TokenIdentity } from "../model/token-identity";
import { nameToken } from "./name-token";

const source = typedCode(
	'import { APP_GUARD } from "@nestjs/core";',
	"class Clock {}",
	'const CLOCK = Symbol("clock");',
	'const PREFIX = "clock";',
	"const LABEL = `${PREFIX}:label`;",
	"const ALIAS = Clock;",
	"const SETTINGS = { label: LABEL };",
	"let mutable = Clock;",
	"export const declaredClass = Clock;",
	"export const symbolConstant = CLOCK;",
	"export const stringConstant = LABEL;",
	"export const packageValue = APP_GUARD;",
	"export const aliasConstant = ALIAS;",
	"export const objectConstant = SETTINGS;",
	"export const reassignable = mutable;"
);
const reader = readerOf(source);
const file = source.declarationOf("Clock").getSourceFile().fileName;

/** The identity of the token the initializer of `name` is bound to. */
function token(name: string): TokenIdentity {
	return nameToken(reader, source.initializerOf(name));
}

describe(nameToken, () => {
	describe("when the name is bound to a token of the project", () => {
		it("identifies a class by its declaration", () => {
			expect.assertions(1);

			expect(token("declaredClass")).toStrictEqual({ file, kind: "declaration", name: "Clock", start: 48 });
		});

		it("identifies a Symbol() constant by its declaration", () => {
			expect.assertions(1);

			expect(token("symbolConstant")).toMatchObject({ file, kind: "declaration", name: "CLOCK" });
		});

		it("identifies a string constant by its value", () => {
			expect.assertions(1);

			expect(token("stringConstant")).toStrictEqual({ kind: "string", value: "clock:label" });
		});
	});

	describe("when the name is bound to a value of a package", () => {
		it("identifies it by its import", () => {
			expect.assertions(1);

			expect(token("packageValue")).toStrictEqual({ kind: "import", name: "APP_GUARD", source: "@nestjs/core" });
		});
	});

	describe("when the identity of the name is not certain", () => {
		it.each([
			["a constant holding another name", "aliasConstant"],
			["a constant holding an object", "objectConstant"],
			["a let", "reassignable"]
		])("returns unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(token(name)).toStrictEqual({ kind: "unknown" });
		});
	});
});
