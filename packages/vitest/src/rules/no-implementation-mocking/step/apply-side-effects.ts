import { containsNodeType, traverse } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isMockResetCall, isViOrJestMethodCall } from "../../../mock";
import type { Resolve } from "../binding/binding-key";
import type { MockState } from "../state/create-mock-state";
import { memberTarget } from "../target/member-target";
import { methodCallTarget } from "../target/method-call-target";
import { spyChainOf } from "./spy-chain-of";

/**
 * Apply a step that is not spy setup. It can capture a mocked result in a
 * `const`, and it removes whatever it may have undone. Resets and
 * reassignments count wherever they appear in the step, including inside
 * conditions and callbacks, since the rule cannot tell whether they run.
 */
export function applySideEffects(step: ESTree.Node, state: MockState, resolve: Resolve): void {
	rememberMockedResults(step, state, resolve);

	traverse(step, (node) => {
		applySideEffect(node, state, resolve);
		return undefined;
	});

	if (invokesCode(step)) {
		state.clearOnce();
	}
}

function applyAssignment(node: ESTree.AssignmentExpression, state: MockState, resolve: Resolve): void {
	if (node.left.type === "MemberExpression") {
		const replaced = memberTarget(node.left, resolve);
		if (replaced !== null) {
			state.reset(replaced);
		}

		return;
	}

	const binding = resolve(node.left);
	if (binding === null) {
		state.reset(null);
		return;
	}

	state.forgetBinding(binding);
}

function applyCall(node: ESTree.CallExpression, state: MockState, resolve: Resolve): void {
	if (isViOrJestMethodCall(node, "restoreAllMocks") || isViOrJestMethodCall(node, "resetAllMocks")) {
		state.reset(null);
		return;
	}

	if (isMockResetCall(node)) {
		state.reset(spyChainOf(node, state, resolve)?.target ?? null);
	}
}

function applySideEffect(node: ESTree.Node, state: MockState, resolve: Resolve): void {
	if (node.type === "CallExpression") {
		applyCall(node, state, resolve);
		return;
	}

	if (node.type === "AssignmentExpression") {
		applyAssignment(node, state, resolve);
	}
}

/** A call may consume a `mock*Once` value, directly or through the code under test. */
function invokesCode(step: ESTree.Node): boolean {
	return (
		containsNodeType(step, "CallExpression") ||
		containsNodeType(step, "NewExpression") ||
		containsNodeType(step, "TaggedTemplateExpression")
	);
}

/** `const result = [await] receiver.method(...)` while that method is mocked. */
function rememberMockedResults(step: ESTree.Node, state: MockState, resolve: Resolve): void {
	if (step.type !== "VariableDeclaration" || step.kind !== "const") {
		return;
	}

	for (const declarator of step.declarations) {
		if (declarator.init === null) {
			continue;
		}

		const target = methodCallTarget(declarator.init, resolve);
		const result = resolve(declarator.id);
		if (target !== null && result !== null && state.isMocked(target)) {
			state.rememberResult(result);
		}
	}
}
