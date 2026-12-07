import type { Scope, Variable } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { variableInScope } from "./variable-in-scope";

function scope(variables: Variable[], upper: Scope | null): Scope {
	return { set: new Map(variables.map((declared) => [declared.name, declared])), upper } as unknown as Scope;
}

function variable(name: string): Variable {
	return { name } as unknown as Variable;
}

describe(variableInScope, () => {
	it("finds a variable declared in the scope itself", () => {
		expect.assertions(1);

		const service = variable("service");

		expect(variableInScope(scope([service], null), "service")).toBe(service);
	});

	it("finds a variable declared in an enclosing scope", () => {
		expect.assertions(1);

		const service = variable("service");

		expect(variableInScope(scope([], scope([service], null)), "service")).toBe(service);
	});

	it("prefers the innermost declaration of a shadowed name", () => {
		expect.assertions(1);

		const inner = variable("service");

		expect(variableInScope(scope([inner], scope([variable("service")], null)), "service")).toBe(inner);
	});

	it("returns null when no scope declares the name", () => {
		expect.assertions(1);

		expect(variableInScope(scope([variable("other")], null), "service")).toBeNull();
	});
});
