import { describe, expect, it } from "vitest";

import { noAnonymousReturnTypeRule } from "./no-anonymous-return-type";
import { lint } from "./testing/lint";

const anonymousReturnType = {
	messageId: "anonymousReturnType",
	ruleId: "typescript/no-anonymous-return-type"
};

describe("no-anonymous-return-type meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noAnonymousReturnTypeRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(noAnonymousReturnTypeRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers no autofix", () => {
		expect.assertions(1);

		expect(noAnonymousReturnTypeRule.meta?.fixable).toBeUndefined();
	});
});

describe("no-anonymous-return-type", () => {
	describe("when a return type is an object type", () => {
		it.each([
			["a function", "function load(): { id: string } { return { id: '' }; }"],
			["an arrow function", "const load = (): { id: string } => ({ id: '' });"],
			["a function expression", "const load = function (): { id: string } { return { id: '' }; };"],
			["a class method", "class Store { load(): { id: string } { return { id: '' }; } }"],
			["an object method", "const store = { load(): { id: string } { return { id: '' }; } };"],
			["an overload", "function load(): { id: string };\nfunction load() { return { id: '' }; }"],
			["a declared function", "declare function load(): { id: string };"],
			["an interface method", "interface Store { load(): { id: string }; }"]
		])("reports it on %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([anonymousReturnType]);
		});
	});

	describe("when an object type is inside the return type", () => {
		it.each([
			["a generic", "async function load(): Promise<{ id: string }> { return { id: '' }; }"],
			["a union", "function load(): { id: string } | null { return null; }"],
			["an array", "function load(): { id: string }[] { return []; }"],
			["a type predicate", "function isUser(value: unknown): value is { id: string } { return true; }"]
		])("reports it in %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([anonymousReturnType]);
		});

		it("reports each object type of the return type", () => {
			expect.assertions(1);

			const result = lint(
				"function load(): [{ id: string }, { name: string }] { return [{ id: '' }, { name: '' }]; }"
			);

			expect(result.messages).toHaveLength(2);
		});

		it("reports nested object types once, on the outermost", () => {
			expect.assertions(2);

			const result = lint("function load(): { user: { id: string } } { return { user: { id: '' } }; }");

			expect(result.messages).toHaveLength(1);
			expect(result.messages[0]?.column).toBe(18);
		});
	});

	describe("when the return type has no object type", () => {
		it.each([
			["a named type", "type User = { id: string };\nfunction load(): User { return { id: '' }; }"],
			["no return type", "function load() { return { id: '' }; }"],
			["a Record", "function load(): Record<string, number> { return {}; }"],
			["an object type in a parameter", "function save(user: { id: string }): void {}"],
			["an object type in a type alias", "type Load = () => User;\ntype User = { id: string };"]
		])("does not report %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});
});
