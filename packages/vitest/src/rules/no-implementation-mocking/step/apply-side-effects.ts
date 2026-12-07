import { containsNodeType, traverse, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isMockResetCall, isViOrJestMethodCall } from "../../../mock";
import type { Resolve } from "../binding/binding-key";
import type { MockState } from "../state/create-mock-state";
import { memberTarget } from "../target/member-target";
import { rememberCaptures } from "./remember-captures";
import { spyChainOf } from "./spy-chain-of";

/**
 * Apply a step that is not spy setup. It removes whatever it may have undone,
 * then remembers the mocked results it captures. Resets and writes count
 * wherever they appear in the step, including inside conditions and
 * callbacks, since the rule cannot tell whether they run. Any later use of a
 * captured object may mutate it, so it forgets that object's fields.
 */
export function applySideEffects(step: ESTree.Node, state: MockState, resolve: Resolve): void {
	traverse(step, (node) => {
		applySideEffect(node, state, resolve);
		return undefined;
	});

	rememberCaptures(step, state, resolve);

	if (invokesCode(step)) {
		state.clearOnce();
	}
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
		applyWrite(node.left, state, resolve);
		return;
	}

	if (node.type === "UpdateExpression") {
		applyWrite(node.argument, state, resolve);
		return;
	}

	if (
		(node.type === "ForInStatement" || node.type === "ForOfStatement") &&
		node.left.type !== "VariableDeclaration"
	) {
		applyWrite(node.left, state, resolve);
		return;
	}

	if (node.type === "Identifier") {
		forgetFieldsOf(node, state, resolve);
	}
}

/** A write to a variable, to `receiver.method`, or through a pattern the rule does not follow. */
function applyWrite(target: ESTree.Node, state: MockState, resolve: Resolve): void {
	const written = unwrapExpression(target);
	if (written.type === "MemberExpression") {
		const replaced = memberTarget(written, resolve);
		if (replaced !== null) {
			state.reset(replaced);
		}

		return;
	}

	const binding = resolve(written);
	if (binding === null) {
		state.forgetAll();
		return;
	}

	state.forgetBinding(binding);
}

function forgetFieldsOf(identifier: ESTree.Node, state: MockState, resolve: Resolve): void {
	const binding = resolve(identifier);
	if (binding !== null) {
		state.forgetFields(binding);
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
