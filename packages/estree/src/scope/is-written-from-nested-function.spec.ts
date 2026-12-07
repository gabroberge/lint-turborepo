import type { Scope, Variable } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isWrittenFromNestedFunction } from "./is-written-from-nested-function";

interface FakeReference {
	from: Scope;
	write: boolean;
}

function functionScope(): Scope {
	const scope = {} as Scope;
	scope.variableScope = scope;
	return scope;
}

function variable(declaredIn: Scope, ...references: FakeReference[]): Variable {
	return {
		references: references.map(({ from, write }) => ({ from, isWrite: () => write })),
		scope: declaredIn
	} as unknown as Variable;
}

describe(isWrittenFromNestedFunction, () => {
	const declaring = functionScope();
	const block = { variableScope: declaring } as Scope;
	const nested = functionScope();

	it("should be false for writes in the declaring function", () => {
		expect.assertions(1);

		expect(
			isWrittenFromNestedFunction(
				variable(declaring, { from: declaring, write: true }, { from: block, write: true })
			)
		).toBe(false);
	});

	it("should be false for reads from a nested function", () => {
		expect.assertions(1);

		expect(isWrittenFromNestedFunction(variable(declaring, { from: nested, write: false }))).toBe(false);
	});

	it("should be true for a write from a nested function", () => {
		expect.assertions(1);

		expect(
			isWrittenFromNestedFunction(
				variable(declaring, { from: declaring, write: true }, { from: nested, write: true })
			)
		).toBe(true);
	});

	it("should compare functions, not blocks, for a block-scoped variable", () => {
		expect.assertions(1);

		expect(isWrittenFromNestedFunction(variable(block, { from: declaring, write: true }))).toBe(false);
	});
});
