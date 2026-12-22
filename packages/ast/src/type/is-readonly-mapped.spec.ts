import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isReadonlyMapped } from "./is-readonly-mapped";

const { checker, typeOf } = typed(
	lines(
		"interface User { name: string; readonly id: number }",
		"type Frozen<T> = { readonly [K in keyof T]: T[K] };",
		"type Thawed<T> = { -readonly [K in keyof T]: T[K] };",
		"type Copy<T> = { [K in keyof T]: T[K] };",
		"export declare const user: User;",
		"export declare const readonlyUser: Readonly<User>;",
		"export declare const frozenUser: Frozen<User>;",
		"export declare const maybeFrozen: Readonly<User> | undefined;",
		"export declare const thawedUser: Thawed<User>;",
		"export declare const copiedUser: Copy<User>;",
		"export declare const partialUser: Partial<User>;",
		"export declare const frozenOrNot: Readonly<User> | User;",
		"export declare const count: number;",
		"export declare const anything: any;"
	)
);

describe(isReadonlyMapped, () => {
	it.each([
		["a Readonly type", "readonlyUser"],
		["a mapped type that adds readonly", "frozenUser"],
		["a Readonly type that may be undefined", "maybeFrozen"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isReadonlyMapped(ts, checker, typeOf(declaration))).toBe(true);
	});

	it.each([
		["an interface", "user"],
		["a mapped type that removes readonly", "thawedUser"],
		["a mapped type that keeps the modifiers", "copiedUser"],
		["a Partial type", "partialUser"],
		["a union with a type that is not mapped", "frozenOrNot"],
		["a primitive", "count"],
		["an untyped value", "anything"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isReadonlyMapped(ts, checker, typeOf(declaration))).toBe(false);
	});
});
