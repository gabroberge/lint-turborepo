import { lines, typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { isSignalWrite } from "./is-signal-write";

const { checker, typeOf } = typedSource(
	lines(
		'import { linkedSignal, model, signal } from "@angular/core";',
		"class Store {",
		"	set(value: number): void {}",
		"	update(value: number): void {}",
		"}",
		"declare const callableStore: Store & (() => number);",
		"export const counter = signal(0);",
		"export const draft = model('');",
		"export const linked = linkedSignal(() => 1);",
		"export const readonlyCounter = counter.asReadonly();",
		"export const cache = new Map<string, number>();",
		"export const store = new Store();",
		"export const callable = callableStore;"
	),
	fileURLToPath(new URL("typed-source.ts", import.meta.url))
);

/** Whether the member `method` of the declaration `name` is a signal write. */
function writes(name: string, method: string): boolean {
	const type = typeOf(name);
	const symbol = type.getProperty(method);
	if (symbol === undefined) {
		throw new Error(`${name} has no member ${method}`);
	}

	return isSignalWrite(checker, symbol, type);
}

describe(isSignalWrite, () => {
	it.each([
		["the set of a writable signal", "counter", "set"],
		["the update of a writable signal", "counter", "update"],
		["the set of a model", "draft", "set"],
		["the update of a linked signal", "linked", "update"]
	])("tells %s", (_name, declaration, method) => {
		expect.assertions(1);

		expect(writes(declaration, method)).toBe(true);
	});

	it.each([
		["the set of a Map", "cache", "set"],
		["the set of a class that is not a signal", "store", "set"],
		["the update of a class that is not a signal", "store", "update"],
		["the set of a callable of another package", "callable", "set"]
	])("does not tell %s", (_name, declaration, method) => {
		expect.assertions(1);

		expect(writes(declaration, method)).toBe(false);
	});

	it("does not tell a member of a signal that has another name", () => {
		expect.assertions(1);

		expect(writes("counter", "asReadonly")).toBe(false);
	});
});
