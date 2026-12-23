import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { awaitedReturnType } from "./awaited-return-type";

const { checker, declarationOf } = typed(
	lines(
		"type Done = Promise<void>;",
		"type Count = number;",
		"interface Stream<Item> { subscribe(next: (item: Item) => void): void }",
		"interface Loop { then(onfulfilled: (value: Loop) => void): void }",
		"export declare function plain(): number;",
		"export declare function aliased(): Count;",
		"export declare function promised(): Promise<string>;",
		"export declare function nested(): Promise<Promise<boolean>>;",
		"export declare function promiseLike(): PromiseLike<number>;",
		"export declare function aliasedPromise(): Done;",
		"export declare function promisedUnion(): Promise<string | undefined>;",
		"export declare function promiseOrValue(): Promise<string> | number;",
		"export declare function stream(): Stream<void>;",
		"export declare function loop(): Loop;",
		"export function inferred() {",
		"	return 1 as number;",
		"}",
		"export function inferredNothing() {}",
		"export async function inferredAsync() {",
		"	return 1 as number;",
		"}",
		"export async function inferredAsyncNothing() {}",
		"export function inferredPromise() {",
		"	return Promise.resolve('a' as string);",
		"}"
	)
);

/** The awaited return type of the top-level function `name`, as TypeScript prints it. */
function awaited(name: string): string | null {
	const declaration = declarationOf(name);
	if (!ts.isFunctionDeclaration(declaration)) {
		throw new Error(`${name} is not a function`);
	}

	const type = awaitedReturnType(checker, declaration);
	if (type === null) {
		return null;
	}

	return checker.typeToString(type);
}

describe(awaitedReturnType, () => {
	describe("when the declared return type is not thenable", () => {
		it.each([
			["a type that is not a promise", "plain", "number"],
			["an alias", "aliased", "number"],
			["a type with a subscribe method", "stream", "Stream<void>"]
		])("gives %s as it is", (_name, declaration, expected) => {
			expect.assertions(1);

			expect(awaited(declaration)).toBe(expected);
		});
	});

	describe("when the declared return type is thenable", () => {
		it.each([
			["a promise", "promised", "string"],
			["a promise of a promise", "nested", "boolean"],
			["a promise-like", "promiseLike", "number"],
			["an alias of a promise", "aliasedPromise", "void"],
			["a promise of a union", "promisedUnion", "string | undefined"],
			["a union of a promise and a value", "promiseOrValue", "string | number"]
		])("unwraps %s", (_name, declaration, expected) => {
			expect.assertions(1);

			expect(awaited(declaration)).toBe(expected);
		});
	});

	describe("when the return type is inferred", () => {
		it.each([
			["a returned value", "inferred", "number"],
			["a body that returns nothing", "inferredNothing", "void"],
			["an async function that returns a value", "inferredAsync", "number"],
			["an async function that returns nothing", "inferredAsyncNothing", "void"],
			["a returned promise", "inferredPromise", "string"]
		])("gives the awaited type of %s", (_name, declaration, expected) => {
			expect.assertions(1);

			expect(awaited(declaration)).toBe(expected);
		});
	});

	describe("when awaiting the result has no type", () => {
		it("gives null for a thenable that resolves to itself", () => {
			expect.assertions(1);

			expect(awaited("loop")).toBeNull();
		});
	});
});
