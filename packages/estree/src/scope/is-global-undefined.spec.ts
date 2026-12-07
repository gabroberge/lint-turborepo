import type { Definition, Scope, Variable } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isGlobalUndefined } from "./is-global-undefined";

function builtInUndefined(): Variable {
	return { defs: [], name: "undefined" } as unknown as Variable;
}

function declaredUndefined(): Variable {
	return { defs: [{ type: "Variable" } as Definition], name: "undefined" } as unknown as Variable;
}

function scope(variables: Variable[], upper: Scope | null): Scope {
	return { set: new Map(variables.map((declared) => [declared.name, declared])), upper } as unknown as Scope;
}

describe(isGlobalUndefined, () => {
	it("returns true when no scope declares undefined", () => {
		expect.assertions(1);

		expect(isGlobalUndefined(scope([], scope([], null)))).toBe(true);
	});

	it("returns true when undefined resolves to the built-in global", () => {
		expect.assertions(1);

		expect(isGlobalUndefined(scope([], scope([builtInUndefined()], null)))).toBe(true);
	});

	it("returns false when the scope itself declares undefined", () => {
		expect.assertions(1);

		expect(isGlobalUndefined(scope([declaredUndefined()], scope([builtInUndefined()], null)))).toBe(false);
	});

	it("returns false when an enclosing scope declares undefined", () => {
		expect.assertions(1);

		expect(isGlobalUndefined(scope([], scope([declaredUndefined()], scope([builtInUndefined()], null))))).toBe(
			false
		);
	});
});
