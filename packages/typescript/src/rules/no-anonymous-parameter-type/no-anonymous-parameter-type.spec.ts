import { describe, expect, it } from "vitest";

import { noAnonymousParameterTypeRule } from "./no-anonymous-parameter-type";
import { lint } from "./testing/lint";

const anonymousParameterType = {
	messageId: "anonymousParameterType",
	ruleId: "typescript/no-anonymous-parameter-type"
};

describe("no-anonymous-parameter-type meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noAnonymousParameterTypeRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(noAnonymousParameterTypeRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers no autofix", () => {
		expect.assertions(1);

		expect(noAnonymousParameterTypeRule.meta?.fixable).toBeUndefined();
	});
});

describe("no-anonymous-parameter-type", () => {
	describe("when a parameter type is an object type", () => {
		it.each([
			["a function", "function save(user: { id: string }): void {}"],
			["an arrow function", "const save = (user: { id: string }): void => {};"],
			["a function expression", "const save = function (user: { id: string }): void {};"],
			["a class method", "class Store { save(user: { id: string }): void {} }"],
			["an object method", "const store = { save(user: { id: string }): void {} };"],
			["an overload", "function save(user: { id: string }): void;\nfunction save(user: unknown): void {}"],
			["a declared function", "declare function save(user: { id: string }): void;"],
			["an interface method", "interface Store { save(user: { id: string }): void; }"],
			["a function type", "type Save = (user: { id: string }) => void;"],
			["a call signature", "interface Save { (user: { id: string }): void; }"],
			[
				"a construct signature",
				"interface StoreConstructor { new (user: { id: string }): Store; }\ntype Store = string;"
			],
			[
				"a constructor type",
				"type StoreConstructor = new (user: { id: string }) => Store;\ntype Store = string;"
			],
			[
				"an object type in a parameter of a returned function",
				"function saver(): (user: { id: string }) => void { return () => {}; }"
			]
		])("reports it on %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([anonymousParameterType]);
		});
	});

	describe("when the parameter is written another way", () => {
		it.each([
			["a destructured parameter", "function save({ id }: { id: string }): void {}"],
			["a parameter with a default", "function save(user: { id: string } = { id: '' }): void {}"],
			["a rest parameter", "function save(...users: { id: string }[]): void {}"],
			["a parameter property", "class Store { constructor(private readonly user: { id: string }) {} }"],
			["an optional parameter", "function save(user?: { id: string }): void {}"]
		])("reports %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([anonymousParameterType]);
		});
	});

	describe("when an object type is inside the parameter type", () => {
		it.each([
			["a generic", "function save(users: Array<{ id: string }>): void {}"],
			["a union", "function save(user: { id: string } | null): void {}"]
		])("reports it in %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([anonymousParameterType]);
		});

		it("reports each parameter", () => {
			expect.assertions(1);

			const result = lint("function save(user: { id: string }, options: { force: boolean }): void {}");

			expect(result.messages).toHaveLength(2);
		});

		it("reports nested object types once, on the outermost", () => {
			expect.assertions(1);

			const result = lint("function save(input: { user: { id: string } }): void {}");

			expect(result.messages).toHaveLength(1);
		});

		it("reports a function type in a parameter once", () => {
			expect.assertions(1);

			const result = lint("function onSave(callback: (user: { id: string }) => void): void {}");

			expect(result.messages).toHaveLength(1);
		});
	});

	describe("when no parameter type is an object type", () => {
		it.each([
			["a named type", "type User = { id: string };\nfunction save(user: User): void {}"],
			["no parameter type", "const save = (user) => user;"],
			["a Record", "function save(users: Record<string, number>): void {}"],
			["an empty object type", "function save(user: {}): void {}"],
			["an object type in a return type", "function load(): { id: string } { return { id: '' }; }"],
			["an object type in a variable", "const user: { id: string } = { id: '' };"],
			[
				"an object type in the return type of a callback",
				"function onLoad(callback: () => { id: string }): void {}"
			]
		])("does not report %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});
});
