import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { forwardedReference } from "./forwarded-reference";

const source = typedCode(
	'import { forwardRef, forwardRef as later } from "@nestjs/common";',
	'import * as nest from "@nestjs/common";',
	"class OrdersModule {}",
	"declare function local(read: () => unknown): unknown;",
	"const read = () => OrdersModule;",
	"export const arrow = forwardRef(() => OrdersModule);",
	"export const block = forwardRef(function () { return OrdersModule; });",
	"export const aliased = later(() => OrdersModule);",
	"export const namespaced = nest.forwardRef(() => OrdersModule);",
	"export const wrapped = (forwardRef(() => OrdersModule) as unknown);",
	"export const otherFunction = local(() => OrdersModule);",
	"export const heldCallback = forwardRef(read);",
	"export const longBody = forwardRef(() => { const found = OrdersModule; return found; });",
	"export const notCall = OrdersModule;"
);
const reader = readerOf(source);

/** The text of what the initializer of `name` forwards to. */
function forwarded(name: string): string | undefined {
	return forwardedReference(reader, source.initializerOf(name))?.getText();
}

describe(forwardedReference, () => {
	describe("when the expression is forwardRef of @nestjs/common around a function written in place", () => {
		it.each([
			["an arrow function", "arrow"],
			["a function with a single return", "block"],
			["an alias of the import", "aliased"],
			["a namespace import", "namespaced"],
			["a wrapped call", "wrapped"]
		])("gives what %s returns", (_, name) => {
			expect.assertions(1);

			expect(forwarded(name)).toBe("OrdersModule");
		});
	});

	describe("when the expression is anything else", () => {
		it.each([
			["a call of another function", "otherFunction"],
			["a callback held by a name", "heldCallback"],
			["a callback with more than a return", "longBody"],
			["an expression that is not a call", "notCall"]
		])("gives nothing for %s", (_, name) => {
			expect.assertions(1);

			expect(forwarded(name)).toBeUndefined();
		});
	});
});
