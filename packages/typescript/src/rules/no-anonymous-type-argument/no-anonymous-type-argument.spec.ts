import { describe, expect, it } from "vitest";

import { noAnonymousTypeArgumentRule } from "./no-anonymous-type-argument";
import { lint } from "./testing/lint";

const anonymousTypeArgument = {
	messageId: "anonymousTypeArgument",
	ruleId: "typescript/no-anonymous-type-argument"
};

describe("no-anonymous-type-argument meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noAnonymousTypeArgumentRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(noAnonymousTypeArgumentRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers no autofix", () => {
		expect.assertions(1);

		expect(noAnonymousTypeArgumentRule.meta?.fixable).toBeUndefined();
	});
});

describe("no-anonymous-type-argument", () => {
	describe("when a type argument is an object type", () => {
		it.each([
			["a call", "const user = load<{ id: string }>();\ndeclare function load<T>(): T;"],
			["a new expression", "const users = new Map<string, { id: string }>();"],
			[
				"a tagged template",
				"const user = tag<{ id: string }>``;\ndeclare function tag<T>(strings: TemplateStringsArray): T;"
			]
		])("reports it on %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([anonymousTypeArgument]);
		});
	});

	describe("when no type argument is an object type", () => {
		it.each([
			[
				"a named type argument",
				"type User = { id: string };\nconst user = load<User>();\ndeclare function load<T>(): T;"
			],
			["no type argument", "const user = load();\ndeclare function load(): unknown;"],
			["an empty object type", "const users = new Set<{}>();"],
			["an object type in a variable", "const user: { id: string } = { id: '' };"]
		])("does not report %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});
});
