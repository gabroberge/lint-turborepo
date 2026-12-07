import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { functionBodyNodes } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Resolve } from "../binding/binding-key";
import type { MockState } from "../state/create-mock-state";
import { createMockState } from "../state/create-mock-state";
import { applyStep } from "../step/apply-step";
import { isMockProduced } from "../value/is-mock-produced";
import { assertedValue } from "./asserted-value";

/**
 * Replay the hooks, then the test, in execution order and collect every
 * asserted value that is the result of a method mocked at that point. A
 * direct `return` or `throw` ends its callback: nothing after it runs.
 */
export function mockedAssertionValues(
	testCallback: FunctionNode,
	hookCallbacks: readonly FunctionNode[],
	resolve: Resolve
): ESTree.Expression[] {
	const state = createMockState();

	for (const hook of hookCallbacks) {
		for (const step of reachableSteps(hook)) {
			applyStep(step, state, resolve);
		}
	}

	const values: ESTree.Expression[] = [];
	for (const step of reachableSteps(testCallback)) {
		const value = mockedValue(step, state, resolve);
		if (value !== null) {
			values.push(value);
		}

		applyStep(step, state, resolve);
	}

	return values;
}

function mockedValue(step: ESTree.Node, state: MockState, resolve: Resolve): ESTree.Expression | null {
	const value = assertedValue(step);
	if (value === null || !isMockProduced(value, state, resolve)) {
		return null;
	}

	return value;
}

function reachableSteps(callback: FunctionNode): ESTree.Node[] {
	const steps = functionBodyNodes(callback);
	const exit = steps.findIndex((step) => step.type === "ReturnStatement" || step.type === "ThrowStatement");
	if (exit === -1) {
		return [...steps];
	}

	return steps.slice(0, exit);
}
