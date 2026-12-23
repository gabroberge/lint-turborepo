import { lines } from "@gabroberge/oxlint-testing";
import { classFrom } from "@gabroberge/typescript-ast";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { staticMethods } from "./static-methods";

/** The kinds of the static functions of the class of `code`, in order. */
function kinds(...code: string[]): string[] {
	return staticMethods(ts, classFrom(ts, lines(...code))).map((method) => ts.SyntaxKind[method.kind]);
}

describe(staticMethods, () => {
	describe("when the class declares static functions", () => {
		it("gives static methods and functions held by static properties, in order", () => {
			expect.assertions(1);

			expect(
				kinds(
					"class DatabaseModule {",
					"	static forRoot() {}",
					"	static forFeature = () => ({});",
					"	static register = (function () {});",
					"}"
				)
			).toStrictEqual(["MethodDeclaration", "ArrowFunction", "FunctionExpression"]);
		});
	});

	describe("when a member is not a static function", () => {
		it("leaves out instance members, accessors and other static properties", () => {
			expect.assertions(1);

			expect(
				kinds(
					"class DatabaseModule {",
					"	configure() {}",
					"	build = () => ({});",
					"	static get options() { return {}; }",
					"	static count = 0;",
					"	static pending;",
					"}"
				)
			).toStrictEqual([]);
		});
	});
});
