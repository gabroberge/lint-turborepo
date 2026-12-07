import { staticMemberName, unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Resolve } from "../binding/binding-key";
import type { MockState } from "../state/create-mock-state";
import { methodCallTarget } from "../target/method-call-target";

/**
 * Whether an expression, optionally awaited, is a mocked method's result:
 * `receiver.method(...)` while it is mocked, a variable that captured one, or
 * a static field of a captured object literal that holds one.
 */
export function isMockProduced(node: ESTree.Node, state: MockState, resolve: Resolve): boolean {
	const value = unwrapAwaitedExpression(node);

	const target = methodCallTarget(value, resolve);
	if (target !== null) {
		return state.isMocked(target);
	}

	if (value.type === "Identifier") {
		const binding = resolve(value);
		return binding !== null && state.isMockedResult(binding);
	}

	if (value.type !== "MemberExpression") {
		return false;
	}

	const field = staticMemberName(value);
	const owner = resolve(value.object);
	return field !== null && owner !== null && state.isMockedField(owner, field);
}
