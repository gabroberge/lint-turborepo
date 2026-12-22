import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { hasCallableMember } from "./has-callable-member";

const { checker, typeOf } = typed(
	lines(
		"interface Greeter { greet(): string }",
		"export declare const greeter: Greeter;",
		"export declare const maybeGreeter: Greeter | undefined;",
		"export declare const greeters: Greeter | { greet: () => void };",
		"export declare const greeterOrText: Greeter | string;",
		"export declare const field: { greet: string };",
		"export declare const anything: any;",
		"export declare const mystery: unknown;"
	)
);

describe(hasCallableMember, () => {
	it.each([
		["an object with the method", "greeter"],
		["an object with the method that may be undefined", "maybeGreeter"],
		["a union of types with the method", "greeters"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(hasCallableMember(checker, typeOf(declaration), "greet")).toBe(true);
	});

	it.each([
		["a union with a type that has none", "greeterOrText"],
		["an object whose member is not a function", "field"],
		["an untyped value", "anything"],
		["an unknown value", "mystery"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(hasCallableMember(checker, typeOf(declaration), "greet")).toBe(false);
	});

	it("does not tell a member the type lacks", () => {
		expect.assertions(1);

		expect(hasCallableMember(checker, typeOf("greeter"), "wave")).toBe(false);
	});
});
