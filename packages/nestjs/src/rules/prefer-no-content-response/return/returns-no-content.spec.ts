import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../../../testing/typed-code";
import { functionDeclaration } from "../testing/function-declaration";
import { returnsNoContent } from "./returns-no-content";

const source = typedCode(
	"// @ts-expect-error The module cannot be resolved.",
	'import { Missing } from "./missing";',
	"interface User {",
	"	id: string;",
	"}",
	"interface Stream<Item> {",
	"	subscribe(next: (item: Item) => void): void;",
	"}",
	"type Done = Promise<void>;",
	"type Nothing = void;",
	"type Settled = Done;",
	"type MaybeUser = User | undefined;",
	"declare function erase(): Promise<void>;",
	"declare function load(): Promise<User>;",
	"export declare function declaredVoid(): void;",
	"export declare function declaredUndefined(): undefined;",
	"export declare function declaredEither(): void | undefined;",
	"export declare function promisedVoid(): Promise<void>;",
	"export declare function promisedUndefined(): Promise<undefined>;",
	"export declare function promisedOrVoid(): Promise<void> | void;",
	"export declare function aliasedVoid(): Nothing;",
	"export declare function aliasedPromise(): Done;",
	"export declare function aliasedAlias(): Settled;",
	"export declare function promisedAlias(): Promise<Nothing>;",
	"export function inferredVoid() {}",
	"export function inferredBareReturn(skip: boolean) {",
	"	if (skip) {",
	"		return;",
	"	}",
	"	void erase();",
	"}",
	"export async function inferredAsyncVoid() {",
	"	await erase();",
	"}",
	"export function inferredPromisedVoid() {",
	"	return erase();",
	"}",
	"export declare function user(): User;",
	"export declare function maybeUser(): User | undefined;",
	"export declare function aliasedMaybeUser(): MaybeUser;",
	"export declare function promisedUser(): Promise<User>;",
	"export declare function promisedUserOrVoid(): Promise<User | void>;",
	"export declare function promisedNull(): Promise<null>;",
	"export declare function nothingOrNull(): undefined | null;",
	"export function inferredUser() {",
	"	return load();",
	"}",
	"export declare function anything(): any;",
	"export declare function promisedAnything(): Promise<any>;",
	"export declare function opaque(): unknown;",
	"export declare function throwing(): never;",
	"export declare function promisedThrowing(): Promise<never>;",
	"export declare function stream(): Stream<void>;",
	"export declare function missing(): Missing;",
	"export declare function promisedMissing(): Promise<Missing>;",
	"// @ts-expect-error The name is not declared.",
	"export declare function undeclared(): Undeclared;"
);

function noContent(name: string): boolean {
	return returnsNoContent(ts, source.checker, functionDeclaration(source, name));
}

describe(returnsNoContent, { timeout: 60_000 }, () => {
	describe("when the declared type is void or undefined, awaited or not", () => {
		it.each([
			["void", "declaredVoid"],
			["undefined", "declaredUndefined"],
			["void or undefined", "declaredEither"],
			["a promise of void", "promisedVoid"],
			["a promise of undefined", "promisedUndefined"],
			["a promise of void, or void", "promisedOrVoid"]
		])("returns true for %s", (_, name) => {
			expect.assertions(1);

			expect(noContent(name)).toBe(true);
		});
	});

	describe("when the declared type is an alias of such a type", () => {
		it.each([
			["an alias of void", "aliasedVoid"],
			["an alias of a promise of void", "aliasedPromise"],
			["an alias of an alias", "aliasedAlias"],
			["a promise of an alias of void", "promisedAlias"]
		])("returns true for %s", (_, name) => {
			expect.assertions(1);

			expect(noContent(name)).toBe(true);
		});
	});

	describe("when the type is inferred from a body that returns nothing", () => {
		it.each([
			["an empty body", "inferredVoid"],
			["a bare return", "inferredBareReturn"],
			["an async body", "inferredAsyncVoid"],
			["a returned promise of void", "inferredPromisedVoid"]
		])("returns true for %s", (_, name) => {
			expect.assertions(1);

			expect(noContent(name)).toBe(true);
		});
	});

	describe("when the type can hold a value", () => {
		it.each([
			["a value", "user"],
			["a value or undefined", "maybeUser"],
			["an alias of a value or undefined", "aliasedMaybeUser"],
			["a promise of a value", "promisedUser"],
			["a promise of a value or void", "promisedUserOrVoid"],
			["a promise of null", "promisedNull"],
			["undefined or null", "nothingOrNull"],
			["an inferred promise of a value", "inferredUser"],
			["a stream of void", "stream"]
		])("returns false for %s", (_, name) => {
			expect.assertions(1);

			expect(noContent(name)).toBe(false);
		});
	});

	describe("when the type says nothing of the value", () => {
		it.each([
			["any", "anything"],
			["a promise of any", "promisedAnything"],
			["unknown", "opaque"],
			["never", "throwing"],
			["a promise of never", "promisedThrowing"],
			["a name of a module that cannot be resolved", "missing"],
			["a promise of such a name", "promisedMissing"],
			["a name that is not declared", "undeclared"]
		])("returns false for %s", (_, name) => {
			expect.assertions(1);

			expect(noContent(name)).toBe(false);
		});
	});
});
