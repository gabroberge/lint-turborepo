import { isWrittenFromNestedFunction, staticKey, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { BindingKey, Resolve } from "../binding/binding-key";
import type { MockState } from "../state/create-mock-state";
import { isMockProduced } from "../value/is-mock-produced";

/**
 * Remember the variables a declaration fills with a mocked result:
 * `const` or `let result = [await] receiver.method(...)`, an alias of such a
 * variable, or a `const` object literal with static keys whose fields hold
 * one. A `let` written from a nested function is not followed, since that
 * write can run at any time.
 */
export function rememberCaptures(step: ESTree.Node, state: MockState, resolve: Resolve): void {
	if (step.type !== "VariableDeclaration" || (step.kind !== "const" && step.kind !== "let")) {
		return;
	}

	for (const declarator of step.declarations) {
		rememberCapture(declarator, step.kind === "const", state, resolve);
	}
}

function isFollowable(binding: BindingKey, isConstant: boolean): boolean {
	if (isConstant) {
		return true;
	}

	return typeof binding !== "string" && !isWrittenFromNestedFunction(binding);
}

/**
 * Fields of an object literal that hold a mocked result. Any spread, computed
 * key, or non-static key makes every field ambiguous. Later keys override
 * earlier ones, as at run time.
 */
function mockedFields(init: ESTree.Expression, state: MockState, resolve: Resolve): Set<string> {
	const object = unwrapExpression(init);
	if (object.type !== "ObjectExpression") {
		return new Set();
	}

	const fields = new Set<string>();
	for (const property of object.properties) {
		if (property.type !== "Property" || property.computed) {
			return new Set();
		}

		const name = staticKey(property.key);
		if (name === null) {
			return new Set();
		}

		if (property.kind === "init" && !property.method && isMockProduced(property.value, state, resolve)) {
			fields.add(name);
		} else {
			fields.delete(name);
		}
	}

	return fields;
}

function rememberCapture(
	declarator: ESTree.VariableDeclarator,
	isConstant: boolean,
	state: MockState,
	resolve: Resolve
): void {
	if (declarator.init === null) {
		return;
	}

	const binding = resolve(declarator.id);
	if (binding === null || !isFollowable(binding, isConstant)) {
		return;
	}

	if (isMockProduced(declarator.init, state, resolve)) {
		state.rememberResult(binding);
		return;
	}

	if (!isConstant) {
		return;
	}

	const fields = mockedFields(declarator.init, state, resolve);
	if (fields.size > 0) {
		state.rememberFields(binding, fields);
	}
}
