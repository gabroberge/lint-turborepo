import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { injectionToken } from "./injection-token";

const source = typedCode(
	'import { forwardRef } from "@nestjs/common";',
	"class Clock {}",
	"export const direct = Clock;",
	"export const forwarded = forwardRef(() => Clock);",
	'export const text = "clock";'
);
const reader = readerOf(source);

describe(injectionToken, () => {
	describe("when the injection point names a token", () => {
		it.each(["direct", "forwarded"])("identifies the class of %s", (name) => {
			expect.assertions(1);

			expect(injectionToken(reader, source.initializerOf(name))).toMatchObject({
				kind: "declaration",
				name: "Clock"
			});
		});

		it("reads a string token", () => {
			expect.assertions(1);

			expect(injectionToken(reader, source.initializerOf("text"))).toStrictEqual({
				kind: "string",
				value: "clock"
			});
		});
	});
});
