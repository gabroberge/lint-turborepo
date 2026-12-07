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
			["an interface method", "interface Store { load(): { id: string }; }"],
			["a function type", "type Load = () => { id: string };"],
			["a callback parameter type", "function onLoad(callback: () => { id: string }): void {}"],
			["a call signature", "interface Load { (): { id: string }; }"],
			["a construct signature", "interface UserConstructor { new (): { id: string }; }"],
			["a constructor type", "type UserConstructor = new () => { id: string };"]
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

		it("reports a function type in the return type once", () => {
			expect.assertions(1);

			const result = lint("function loader(): () => { id: string } { return () => ({ id: '' }); }");

			expect(result.messages).toHaveLength(1);
		});
	});

	describe("when the return type has no object type", () => {
		it.each([
			["a named type", "type User = { id: string };\nfunction load(): User { return { id: '' }; }"],
			["no return type", "function load() { return { id: '' }; }"],
			["a Record", "function load(): Record<string, number> { return {}; }"],
			["an empty object type", "function load(): {} { return {}; }"],
			["an object type in a parameter", "function save(user: { id: string }): void {}"],
			["a function type returning a named type", "type Load = () => User;\ntype User = { id: string };"],
			[
				"an object type in a parameter of a returned function",
				"function loader(): (options: { id: string }) => void { return () => {}; }"
			]
		])("does not report %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});
});
