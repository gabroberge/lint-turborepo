import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import type { TokenIdentity } from "../model/token-identity";
import { expressionToken } from "./expression-token";

const source = typedCode(
	'import * as core from "@nestjs/core";',
	"class Clock {}",
	'const PREFIX = "clock";',
	"const tokens = { clock: PREFIX };",
	"declare function getToken(target: unknown): string;",
	'export const literal = "clock";',
	"export const template = `${PREFIX}:label`;",
	"export const wrapped = (Clock as unknown);",
	"export const namespaced = core.APP_PIPE;",
	"export const member = tokens.clock;",
	"export const call = getToken(Clock);"
);
const reader = readerOf(source);

/** The identity of the token the initializer of `name` is written as. */
function token(name: string): TokenIdentity {
	return expressionToken(reader, source.initializerOf(name));
}

describe(expressionToken, () => {
	describe("when the expression is a constant string", () => {
		it.each([
			["a string literal", "literal", "clock"],
			["a template literal over constants", "template", "clock:label"]
		])("reads %s", (_, name, value) => {
			expect.assertions(1);

			expect(token(name)).toStrictEqual({ kind: "string", value });
		});
	});

	describe("when the expression is a name", () => {
		it("identifies a wrapped class by its declaration", () => {
			expect.assertions(1);

			expect(token("wrapped")).toMatchObject({ kind: "declaration", name: "Clock" });
		});

		it("identifies a member of a namespace import by its import", () => {
			expect.assertions(1);

			expect(token("namespaced")).toStrictEqual({ kind: "import", name: "APP_PIPE", source: "@nestjs/core" });
		});
	});

	describe("when the expression has no certain identity", () => {
		it.each([
			["a member of an object", "member"],
			["a call", "call"]
		])("returns unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(token(name)).toStrictEqual({ kind: "unknown" });
		});
	});
});
