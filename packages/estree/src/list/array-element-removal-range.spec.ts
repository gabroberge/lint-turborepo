import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { arrayElementRemovalRange } from "./array-element-removal-range";

/** The removal range of the identifier `removed` that `code` reads once. */
function removalRange(code: string): [number, number] | null {
	const [found] = visitCode<[number, number] | null>(code, "index.ts", (context, collect) => ({
		Identifier(node) {
			if (node.name === "removed") {
				collect(arrayElementRemovalRange(context.sourceCode, node));
			}
		}
	}));
	if (found === undefined) {
		throw new Error("the code does not read `removed`");
	}

	return found;
}

/** `code` without the element `removed` of its array. */
function without(code: string): string {
	const range = removalRange(code);
	if (range === null) {
		throw new Error("the element has no removal range");
	}

	return code.slice(0, range[0]) + code.slice(range[1]);
}

describe(arrayElementRemovalRange, () => {
	describe("when another element follows", () => {
		it.each([
			["the first element", "list = [removed, a, b];", "list = [a, b];"],
			["an element in the middle", "list = [a, removed, b];", "list = [a, b];"],
			["an element before one in parentheses", "list = [removed, (a)];", "list = [(a)];"],
			["an element before a spread", "list = [removed, ...rest];", "list = [...rest];"],
			["the comment written after its comma", "list = [removed, /* note */ a];", "list = [a];"]
		])("removes %s with the comma after it", (_, code, expected) => {
			expect.assertions(1);

			expect(without(code)).toBe(expected);
		});

		it("keeps the layout of an array written on several lines", () => {
			expect.assertions(1);

			const code = lines("list = [", "\tremoved,", "\ta", "];");

			expect(without(code)).toBe(lines("list = [", "\ta", "];"));
		});
	});

	describe("when no element follows", () => {
		it.each([
			["the last element", "list = [a, removed];", "list = [a];"],
			["the last element before a trailing comma", "list = [a, removed,];", "list = [a,];"],
			["the last element after one in parentheses", "list = [(a), removed];", "list = [(a)];"]
		])("removes %s with the comma before it", (_, code, expected) => {
			expect.assertions(1);

			expect(without(code)).toBe(expected);
		});

		it("keeps the layout of an array written on several lines", () => {
			expect.assertions(1);

			const code = lines("list = [", "\ta,", "\tremoved", "];");

			expect(without(code)).toBe(lines("list = [", "\ta", "];"));
		});
	});

	describe("when the element is alone in its array", () => {
		it.each([
			["the element", "list = [removed];", "list = [];"],
			["the element and its trailing comma", "list = [removed,];", "list = [];"],
			["the element and the space around it", "list = [ removed ];", "list = [];"]
		])("removes %s", (_, code, expected) => {
			expect.assertions(1);

			expect(without(code)).toBe(expected);
		});
	});

	describe("when the range cannot be read from the tokens", () => {
		it.each([
			["an element written in parentheses", "list = [(removed), a];"],
			["an argument of a call", "call(removed, a);"],
			["the argument of a spread element", "list = [...removed, a];"],
			["an element under a type assertion", "list = [removed as unknown, a];"]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(removalRange(code)).toBeNull();
		});
	});
});
