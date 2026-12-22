import { describe, expect, it } from "vitest";

import { visitStaticFunctions } from "../testing/visit-static-functions";
import { staticFunctions } from "./static-functions";

/** The source text of each static function of a class with `members`. */
function functions(...members: string[]): string[] {
	return visitStaticFunctions(["class DatabaseModule {", ...members, "}"], (sourceCode, _, method) =>
		sourceCode.getText(method)
	);
}

describe(staticFunctions, () => {
	describe("when the class declares static functions", () => {
		it("returns the function of a static method", () => {
			expect.assertions(1);

			expect(functions("static forRoot() { return 1; }")).toStrictEqual(["() { return 1; }"]);
		});

		it.each([
			["an arrow", "static forRoot = () => 1;", "() => 1"],
			["a function expression", "static forRoot = function () { return 1; };", "function () { return 1; }"]
		])("returns %s written as the value of a static property", (_, member, text) => {
			expect.assertions(1);

			expect(functions(member)).toStrictEqual([text]);
		});

		it("returns them in source order", () => {
			expect.assertions(1);

			expect(functions("static register = () => 2;", "static forRoot() { return 1; }")).toStrictEqual([
				"() => 2",
				"() { return 1; }"
			]);
		});
	});

	describe("when a member is not a static function", () => {
		it.each([
			["an instance method", "configure() { return 1; }"],
			["a static accessor", "static get options() { return 1; }"],
			["a static property holding a value", "static options = { global: true };"],
			["a static property without a value", "static options: Options;"],
			["an instance property holding a function", "build = () => 1;"],
			["a static block", "static { register(); }"],
			["a constructor", "constructor() {}"]
		])("leaves out %s", (_, member) => {
			expect.assertions(1);

			expect(functions(member)).toStrictEqual([]);
		});
	});
});
