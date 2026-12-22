import { describe, expect, it } from "vitest";

import { readProbes } from "../testing/read-probes";
import { forwardReference } from "./forward-reference";

const IMPORT = 'import { forwardRef } from "@nestjs/common";';

/** The source text of what each `probe = …;` of `code` forwards to. */
function forwarded(...code: string[]): (string | null)[] {
	return readProbes(code, (sourceCode, expression) => {
		const reference = forwardReference(sourceCode, expression);
		if (reference === null) {
			return null;
		}

		return sourceCode.getText(reference);
	});
}

describe(forwardReference, () => {
	describe("when the expression is a forwardRef of @nestjs/common", () => {
		it.each([
			["an arrow with an expression body", "probe = forwardRef(() => OrdersModule);"],
			["an arrow with a single return", "probe = forwardRef(() => { return OrdersModule; });"],
			["a function expression", "probe = forwardRef(function () { return OrdersModule; });"],
			["a call under a wrapper", "probe = (forwardRef(() => OrdersModule) as Type);"]
		])("returns what %s returns", (_, code) => {
			expect.assertions(1);

			expect(forwarded(IMPORT, code)).toStrictEqual(["OrdersModule"]);
		});

		it.each([
			[
				"an aliased import",
				'import { forwardRef as lazy } from "@nestjs/common";',
				"probe = lazy(() => OrdersModule);"
			],
			[
				"a namespace import",
				'import * as nest from "@nestjs/common";',
				"probe = nest.forwardRef(() => OrdersModule);"
			]
		])("recognizes it through %s", (_, declaration, code) => {
			expect.assertions(1);

			expect(forwarded(declaration, code)).toStrictEqual(["OrdersModule"]);
		});
	});

	describe("when the callback cannot be read", () => {
		it.each([
			["a callback defined elsewhere", "probe = forwardRef(resolveOrders);"],
			["a callback with several statements", "probe = forwardRef(() => { register(); return OrdersModule; });"],
			["a callback that returns nothing", "probe = forwardRef(() => { return; });"],
			["no callback", "probe = forwardRef();"],
			["several arguments", "probe = forwardRef(() => OrdersModule, extra);"]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(forwarded(IMPORT, code)).toStrictEqual([null]);
		});
	});

	describe("when the expression is not a forwardRef of @nestjs/common", () => {
		it.each<[string, string[]]>([
			[
				"a forwardRef of another package",
				['import { forwardRef } from "@angular/core";', "probe = forwardRef(() => A);"]
			],
			["a forwardRef nothing imports", ["probe = forwardRef(() => A);"]],
			["another call", [IMPORT, "probe = lazy(() => A);"]],
			["a class reference", [IMPORT, "probe = A;"]]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(forwarded(...code)).toStrictEqual([null]);
		});
	});
});
