import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import type { TokenIdentity } from "../model/token-identity";
import { injectElement } from "./inject-element";

const source = typedCode(
	'import { forwardRef } from "@nestjs/common";',
	"const rest = { optional: true };",
	'export const plain = "clock";',
	'export const forwarded = forwardRef(() => "clock");',
	'export const optional = { token: "clock", optional: true };',
	'export const optionalForwarded = { token: forwardRef(() => "clock"), optional: true };',
	"export const withoutToken = { optional: true };",
	'export const withSpread = { token: "clock", ...rest };'
);
const reader = readerOf(source);

/** The token of the position the initializer of `name` is, as an element of `inject`. */
function token(name: string): TokenIdentity {
	return injectElement(reader, source.initializerOf(name)).token;
}

describe(injectElement, () => {
	describe("when the element names a token", () => {
		it.each(["plain", "forwarded", "optional", "optionalForwarded"])("reads the token of %s", (name) => {
			expect.assertions(1);

			expect(token(name)).toStrictEqual({ kind: "string", value: "clock" });
		});
	});

	describe("when the element is an object that cannot be read", () => {
		it.each([
			["an object without token", "withoutToken"],
			["an object with a spread", "withSpread"]
		])("gives an unknown token for %s", (_, name) => {
			expect.assertions(1);

			expect(token(name)).toStrictEqual({ kind: "unknown" });
		});
	});
});
