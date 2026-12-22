import { describe, expect, it } from "vitest";

import { readProbes } from "../testing/read-probes";
import { isSymbolCall } from "./is-symbol-call";

/** Whether the right-hand side of each `probe = …;` of `code` is a call of the global `Symbol`. */
function symbolCalls(...code: string[]): boolean[] {
	return readProbes(code, isSymbolCall);
}

describe(isSymbolCall, () => {
	describe("when the expression calls the global Symbol", () => {
		it.each([
			["a description", 'probe = Symbol("cache");'],
			["no description", "probe = Symbol();"],
			["a wrapper", 'probe = (Symbol("cache") as symbol);']
		])("returns true with %s", (_, code) => {
			expect.assertions(1);

			expect(symbolCalls(code)).toStrictEqual([true]);
		});
	});

	describe("when the expression is anything else", () => {
		it.each<[string, string[]]>([
			["a registered symbol", ['probe = Symbol.for("cache");']],
			["a well-known symbol", ["probe = Symbol.iterator;"]],
			["another call", ['probe = createToken("cache");']],
			["a call of a local Symbol", ['import { Symbol } from "./symbol";', 'probe = Symbol("cache");']],
			["a string", ['probe = "cache";']]
		])("returns false for %s", (_, code) => {
			expect.assertions(1);

			expect(symbolCalls(...code)).toStrictEqual([false]);
		});
	});
});
