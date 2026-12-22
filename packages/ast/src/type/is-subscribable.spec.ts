import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isSubscribable } from "./is-subscribable";

const { checker, typeOf } = typed(
	lines(
		"interface Subscribable<T> { subscribe(observer: (value: T) => void): { unsubscribe(): void } }",
		"declare class Observable<T> implements Subscribable<T> {",
		"	subscribe(observer: (value: T) => void): { unsubscribe(): void };",
		"	pipe(): Observable<T>;",
		"}",
		"declare class Subject<T> extends Observable<T> { next(value: T): void }",
		"export declare const stream: Observable<number>;",
		"export declare const subject: Subject<number>;",
		"export declare const subscribable: Subscribable<number>;",
		"export declare const maybeStream: Observable<number> | undefined;",
		"export declare const streams: Observable<number> | Subject<string>;",
		"export declare const streamOrList: Observable<number[]> | number[];",
		"export declare const promise: Promise<number>;",
		"export declare const field: { subscribe: string };",
		"export declare const anything: any;"
	)
);

describe(isSubscribable, () => {
	it.each([
		["an observable", "stream"],
		["a subclass of an observable", "subject"],
		["a subscribable", "subscribable"],
		["an observable that may be undefined", "maybeStream"],
		["a union of observables", "streams"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isSubscribable(checker, typeOf(declaration))).toBe(true);
	});

	it.each([
		["a promise", "promise"],
		["a union with a type that cannot be subscribed to", "streamOrList"],
		["a member that is not a function", "field"],
		["an untyped value", "anything"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isSubscribable(checker, typeOf(declaration))).toBe(false);
	});
});
