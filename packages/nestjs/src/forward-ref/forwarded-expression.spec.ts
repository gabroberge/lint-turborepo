import { visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { forwardedExpression } from "./forwarded-expression";

/** The source text of what each call of `code` forwards to, in source order. */
function forwarded(code: string): (string | null)[] {
	return visitCode<string | null>(code, "users.module.ts", (context, collect) => ({
		CallExpression(node) {
			const expression = forwardedExpression(node);
			if (expression === null) {
				collect(null);

				return;
			}

			collect(context.sourceCode.getText(expression));
		}
	}));
}

describe(forwardedExpression, () => {
	describe("when the only argument is a function that only returns", () => {
		it.each([
			["an arrow with an expression body", "forwardRef(() => OrdersModule);", "OrdersModule"],
			["an arrow with a single return", "forwardRef(() => { return OrdersModule; });", "OrdersModule"],
			["a function expression", "forwardRef(function () { return OrdersModule; });", "OrdersModule"],
			["an arrow that returns a member", "forwardRef(() => orders.OrdersModule);", "orders.OrdersModule"]
		])("returns what %s returns", (_, code, expected) => {
			expect.assertions(1);

			expect(forwarded(code)).toStrictEqual([expected]);
		});
	});

	describe("when the callback cannot be read", () => {
		it.each([
			["a callback defined elsewhere", "forwardRef(resolveOrders);"],
			["a callback with several statements", "forwardRef(() => { const loaded = true; return OrdersModule; });"],
			["a callback that returns nothing", "forwardRef(() => { return; });"],
			["a callback under a wrapper", "forwardRef((() => OrdersModule) as Resolver);"],
			["no callback", "forwardRef();"],
			["several arguments", "forwardRef(() => OrdersModule, extra);"]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(forwarded(code)).toStrictEqual([null]);
		});
	});
});
