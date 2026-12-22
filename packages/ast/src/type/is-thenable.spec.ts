import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isThenable } from "./is-thenable";

const { checker, typeOf } = typed(
	lines(
		"interface Thenable { then(onfulfilled: () => void): void }",
		"export declare const promise: Promise<number>;",
		"export declare const like: PromiseLike<number>;",
		"export declare const thenable: Thenable;",
		"export declare const maybePromise: Promise<number> | undefined;",
		"export declare const promises: Promise<number> | PromiseLike<string>;",
		"export declare const promiseOrList: Promise<number[]> | number[];",
		"export declare const stream: { subscribe(): void };",
		"export declare const anything: any;"
	)
);

describe(isThenable, () => {
	it.each([
		["a promise", "promise"],
		["a promise-like", "like"],
		["a thenable", "thenable"],
		["a promise that may be undefined", "maybePromise"],
		["a union of promises", "promises"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isThenable(checker, typeOf(declaration))).toBe(true);
	});

	it.each([
		["a union with a type that is not thenable", "promiseOrList"],
		["an object without then", "stream"],
		["an untyped value", "anything"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isThenable(checker, typeOf(declaration))).toBe(false);
	});
});
