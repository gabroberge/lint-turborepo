import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { annotatedWithContent } from "./annotated-with-content";

/** What the method `find`, written with `annotation` after the lines of `declarations`, is told. */
function told(annotation: string, ...declarations: string[]): boolean[] {
	const code = lines(...declarations, "class UsersController {", `\tfind()${annotation} {}`, "}");

	return visitCode<boolean>(code, "users.controller.ts", (context, collect) => ({
		MethodDefinition(node) {
			collect(annotatedWithContent(context.sourceCode, node.value.returnType?.typeAnnotation ?? null));
		}
	}));
}

describe(annotatedWithContent, () => {
	describe("when the written type holds a value", () => {
		it.each([
			["a string", "string"],
			["a number", "number"],
			["a boolean", "boolean"],
			["a bigint", "bigint"],
			["a symbol", "symbol"],
			["an object", "object"],
			["null", "null"],
			["a string literal", '"done"'],
			["a template literal", "`user-${string}`"],
			["an array", "User[]"],
			["a tuple", "[User, number]"],
			["a function", "() => void"],
			["a constructor", "new () => User"],
			["a value or undefined", "string | undefined"],
			["a value or void", "void | number"],
			["a reference or null", "User | null"],
			["a parenthesized union", "(string | undefined)"]
		])("returns true for %s", (_, type) => {
			expect.assertions(1);

			expect(told(`: ${type}`)).toStrictEqual([true]);
		});
	});

	describe("when the written type accepts any value or none", () => {
		it.each([
			["any", "any"],
			["unknown", "unknown"],
			["never", "never"],
			["a promise of never", "Promise<never>"],
			["a promise of any", "Promise<any>"]
		])("returns true for %s", (_, type) => {
			expect.assertions(1);

			expect(told(`: ${type}`)).toStrictEqual([true]);
		});
	});

	describe("when the written type is the global Promise of a type that holds a value", () => {
		it.each([
			["a promise of a string", "Promise<string>"],
			["a promise of an array", "Promise<User[]>"],
			["a promise of null", "Promise<null>"],
			["a promise of a value or undefined", "Promise<string | undefined>"],
			["a promise of a promise of a value", "Promise<Promise<number>>"],
			["a promise of a value, or void", "Promise<string> | void"]
		])("returns true for %s", (_, type) => {
			expect.assertions(1);

			expect(told(`: ${type}`)).toStrictEqual([true]);
		});
	});

	describe("when the written type does not settle what is returned", () => {
		it.each([
			["no annotation", ""],
			["void", ": void"],
			["undefined", ": undefined"],
			["void or undefined", ": void | undefined"],
			["a promise of void", ": Promise<void>"],
			["a promise of undefined", ": Promise<undefined>"],
			["a type reference", ": User"],
			["a type reference or undefined", ": User | undefined"],
			["a promise of a type reference", ": Promise<User>"],
			["a generic reference", ": Observable<void>"],
			["an object literal type", ": { then(): void }"],
			["never in a union with void", ": never | void"],
			["a promise of never, or void", ": Promise<never> | void"],
			["a promise without a type argument", ": Promise"],
			["a member named Promise", ": api.Promise<string>"]
		])("returns false for %s", (_, annotation) => {
			expect.assertions(1);

			expect(told(annotation)).toStrictEqual([false]);
		});
	});

	describe("when the file declares its own Promise", () => {
		it.each([
			["a type alias", "type Promise<Value> = void;"],
			["an import", 'import { Promise } from "./promise";'],
			["a class", "class Promise<Value> {}"]
		])("returns false for a Promise bound to %s", (_, declaration) => {
			expect.assertions(1);

			expect(told(": Promise<string>", declaration)).toStrictEqual([false]);
		});
	});
});
