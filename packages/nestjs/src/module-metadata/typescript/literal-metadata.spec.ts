import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import type { ModuleMetadata } from "../model/module-metadata";
import { literalMetadata } from "./literal-metadata";
import type { SourcedEntry } from "./sourced-entry";

const source = typedCode(
	"class Clock {}",
	"class ClockController {}",
	"class TimeModule {}",
	"const PROVIDERS = [Clock];",
	"const rest = { exports: [Clock] };",
	"declare function build(): unknown[];",
	"export const complete = { imports: [TimeModule], controllers: [ClockController], providers: PROVIDERS, exports: [Clock] };",
	"export const partial = { providers: build() };",
	"export const withSpread = { providers: [Clock], ...rest };",
	'export const withComputedKey = { ["providers"]: [Clock] };'
);
const reader = readerOf(source);

/** The metadata of the object literal that initializes `name`. */
function metadata(name: string): ModuleMetadata<SourcedEntry> {
	const object = source.initializerOf(name);
	if (!ts.isObjectLiteralExpression(object)) {
		throw new Error(`${name} is not initialized with an object literal`);
	}

	return literalMetadata(reader, object);
}

/** The names of the tokens of each array of the metadata, with whether the array is resolved. */
function summary(name: string): Record<keyof ModuleMetadata, [string[], boolean]> {
	const read = metadata(name);
	const list = (key: keyof ModuleMetadata): [string[], boolean] => [
		read[key].entries.map((entry) => tokenName(entry)),
		read[key].resolved
	];

	return {
		controllers: list("controllers"),
		exports: list("exports"),
		imports: list("imports"),
		providers: list("providers")
	};
}

function tokenName(entry: SourcedEntry): string {
	if (entry.kind === "unknown" || entry.token.kind !== "declaration") {
		return entry.kind;
	}

	return entry.token.name;
}

describe(literalMetadata, () => {
	describe("when every property of the object is static", () => {
		it("reads the four arrays, one held by a constant included", () => {
			expect.assertions(1);

			expect(summary("complete")).toStrictEqual({
				controllers: [["ClockController"], true],
				exports: [["Clock"], true],
				imports: [["TimeModule"], true],
				providers: [["Clock"], true]
			});
		});

		it("leaves unresolved an array that is not written as one, and resolved those that are not set", () => {
			expect.assertions(1);

			expect(summary("partial")).toStrictEqual({
				controllers: [[], true],
				exports: [[], true],
				imports: [[], true],
				providers: [[], false]
			});
		});
	});

	describe("when a property may set any of the arrays", () => {
		it.each(["withSpread", "withComputedKey"])("leaves the four arrays unresolved for %s", (name) => {
			expect.assertions(1);

			expect(summary(name)).toStrictEqual({
				controllers: [[], false],
				exports: [[], false],
				imports: [[], false],
				providers: [[], false]
			});
		});
	});
});
