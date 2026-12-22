import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isForwardRefCall } from "./is-forward-ref-call";

/** Whether each call of `code` is a `forwardRef` of `@nestjs/common`, in source order. */
function forwardRefCalls(...code: string[]): boolean[] {
	return visitCode<boolean>(lines(...code), "users.module.ts", (context, collect) => ({
		CallExpression(node) {
			collect(isForwardRefCall(context.sourceCode, node));
		}
	}));
}

describe(isForwardRefCall, () => {
	describe("when the callee is bound to the forwardRef of @nestjs/common", () => {
		it.each([
			["the imported name", 'import { forwardRef } from "@nestjs/common";', "forwardRef(() => OrdersModule);"],
			["an alias", 'import { forwardRef as lazy } from "@nestjs/common";', "lazy(() => OrdersModule);"],
			["a namespace import", 'import * as nest from "@nestjs/common";', "nest.forwardRef(() => OrdersModule);"],
			["a callee under a wrapper", 'import { forwardRef } from "@nestjs/common";', "(forwardRef)(() => A);"],
			["a call without a callback", 'import { forwardRef } from "@nestjs/common";', "forwardRef();"]
		])("returns true for %s", (_, declaration, call) => {
			expect.assertions(1);

			expect(forwardRefCalls(declaration, call)).toStrictEqual([true]);
		});
	});

	describe("when the callee is anything else", () => {
		it.each([
			["a forwardRef of another package", 'import { forwardRef } from "@angular/core";', "forwardRef(() => A);"],
			["a forwardRef nothing imports", "", "forwardRef(() => A);"],
			["a local function of the same name", "function forwardRef(value: unknown) {}", "forwardRef(() => A);"],
			["another export of the package", 'import { Inject } from "@nestjs/common";', "Inject(TOKEN);"],
			[
				"a type-only import",
				'import type { forwardRef } from "@nestjs/common";',
				"forwardRef(() => OrdersModule);"
			],
			[
				"a method of the same name",
				'import { forwardRef } from "@nestjs/common";',
				"registry.forwardRef(() => OrdersModule);"
			]
		])("returns false for %s", (_, declaration, call) => {
			expect.assertions(1);

			expect(forwardRefCalls(declaration, call)).toStrictEqual([false]);
		});

		it("returns false for a name a parameter shadows", () => {
			expect.assertions(1);

			const calls = forwardRefCalls(
				'import { forwardRef } from "@nestjs/common";',
				"function register(forwardRef: (callback: () => unknown) => unknown) {",
				"\tforwardRef(() => OrdersModule);",
				"}"
			);

			expect(calls).toStrictEqual([false]);
		});
	});
});
