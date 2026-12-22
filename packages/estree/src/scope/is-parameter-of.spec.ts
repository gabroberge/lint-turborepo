import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isParameterOf } from "./is-parameter-of";

/** Whether the callee of each `send()` call of `code` is a parameter of the function named `handler`, in source order. */
function sendsOfHandler(...code: string[]): boolean[] {
	return visitCode<boolean>(lines(...code), "index.ts", (context, collect) => {
		const handlers: ESTree.Function[] = [];

		return {
			CallExpression(node) {
				const [handler] = handlers;
				if (handler === undefined || node.callee.type !== "Identifier" || node.callee.name !== "send") {
					return;
				}

				collect(isParameterOf(context.sourceCode, node.callee, handler));
			},
			FunctionDeclaration(node) {
				if (node.id?.name === "handler") {
					handlers.push(node);
				}
			}
		};
	});
}

describe(isParameterOf, () => {
	describe("when the identifier refers to a parameter of the function", () => {
		it.each([
			["a plain parameter", "send: () => void"],
			["a parameter with a default value", "send = fallback"],
			["a destructured parameter", "{ send }: Response"],
			["a rest parameter", "...send: unknown[]"]
		])("returns true for %s", (_, parameter) => {
			expect.assertions(1);

			expect(sendsOfHandler(`function handler(${parameter}) {`, "\tsend();", "}")).toStrictEqual([true]);
		});

		it("returns true from a nested function", () => {
			expect.assertions(1);

			const found = sendsOfHandler("function handler(send: () => void) {", "\treturn () => send();", "}");

			expect(found).toStrictEqual([true]);
		});
	});

	describe("when a closer declaration shadows the parameter", () => {
		it.each([
			["a parameter of a nested function", "\treturn (send: () => void) => send();"],
			["a constant of a nested block", "\t{ const send = fallback; send(); }"]
		])("returns false for %s", (_, body) => {
			expect.assertions(1);

			expect(sendsOfHandler("function handler(send: () => void) {", body, "}")).toStrictEqual([false]);
		});
	});

	describe("when the identifier does not refer to a parameter of the function", () => {
		it.each([
			["a constant of its body", ["function handler() {", "\tconst send = fallback;", "\tsend();", "}"]],
			[
				"a parameter of an enclosing function",
				["function outer(send: () => void) {", "\tfunction handler() {", "\t\tsend();", "\t}", "}"]
			],
			["a name nothing declares", ["function handler() {", "\tsend();", "}"]]
		])("returns false for %s", (_, code) => {
			expect.assertions(1);

			expect(sendsOfHandler(...code)).toStrictEqual([false]);
		});

		it("returns false outside the function", () => {
			expect.assertions(1);

			const found = sendsOfHandler("function handler(send: () => void) {", "\tsend();", "}", "send();");

			expect(found).toStrictEqual([true, false]);
		});
	});
});
