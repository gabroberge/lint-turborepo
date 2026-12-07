import { describe, expect, it } from "vitest";

import { noAnonymousDeclarationTypeRule } from "./no-anonymous-declaration-type";
import { lint } from "./testing/lint";

const anonymousDeclarationType = {
	messageId: "anonymousDeclarationType",
	ruleId: "typescript/no-anonymous-declaration-type"
};

describe("no-anonymous-declaration-type meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noAnonymousDeclarationTypeRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(noAnonymousDeclarationTypeRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers no autofix", () => {
		expect.assertions(1);

		expect(noAnonymousDeclarationTypeRule.meta?.fixable).toBeUndefined();
	});
});

describe("no-anonymous-declaration-type", () => {
	describe("when a declaration type is an object type", () => {
		it.each([
			["a variable", "const user: { id: string } = { id: '' };"],
			["a declared variable", "declare const user: { id: string };"],
			["a destructured variable", "const { id }: { id: string } = { id: '' };"],
			["a class field", "class Store { user: { id: string } = { id: '' }; }"],
			["an abstract class field", "abstract class Store { abstract user: { id: string }; }"],
			["a class accessor", "class Store { accessor user: { id: string } = { id: '' }; }"]
		])("reports it on %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([anonymousDeclarationType]);
		});
	});

	describe("when an object type is inside the declaration type", () => {
		it.each([
			["an array", "const users: { id: string }[] = [];"],
			["a generic", "const users: Array<{ id: string }> = [];"],
			["a union", "let user: { id: string } | null = null;"]
		])("reports it in %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([anonymousDeclarationType]);
		});

		it("reports an index signature", () => {
			expect.assertions(1);

			expect(lint("const counts: { [key: string]: number } = {};").messages).toMatchObject([
				anonymousDeclarationType
			]);
		});

		it("reports nested object types once, on the outermost", () => {
			expect.assertions(1);

			const result = lint("const input: { user: { id: string } } = { user: { id: '' } };");

			expect(result.messages).toHaveLength(1);
		});
	});

	describe("when no declaration type is an object type", () => {
		it.each([
			["a named type", "type User = { id: string };\nconst user: User = { id: '' };"],
			["no type annotation", "const user = { id: '' };"],
			["a Record", "const counts: Record<string, number> = {};"],
			["an empty object type", "const user: {} = {};"],
			["an object type in a function type parameter", "const save: (user: { id: string }) => void = () => {};"],
			["an object type in a function type return", "const load: () => { id: string } = () => ({ id: '' });"],
			["an object type in an interface", "interface Store { user: { id: string }; }"],
			[
				"an object type in a call type argument",
				"const user = load<{ id: string }>();\ndeclare function load<T>(): T;"
			]
		])("does not report %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});
});
