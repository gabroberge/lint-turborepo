import { callsInChain, unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isSpyOnCall } from "../../../mock";
import type { Resolve } from "../binding/binding-key";
import type { MockState } from "../state/create-mock-state";
import type { MethodTarget } from "../target/method-target";
import { spyOnTarget } from "../target/spy-on-target";

export interface SpyChain {
	/** Calls made on the spy, in execution order. */
	calls: ESTree.CallExpression[];
	/** `null` when the spied method cannot be established. */
	target: MethodTarget | null;
}

/**
 * A chain that starts at `vi.spyOn(...)` or at a variable known to hold a spy,
 * such as `vi.spyOn(service, "run").mockReturnValue(1)` or `spy.mockReset()`.
 */
export function spyChainOf(expression: ESTree.Expression, state: MockState, resolve: Resolve): SpyChain | null {
	const calls = callsInChain(expression).toReversed();
	const [root, ...rest] = calls;
	if (root === undefined) {
		return null;
	}

	if (isSpyOnCall(root)) {
		return { calls: rest, target: spyOnTarget(root, resolve) };
	}

	const callee = unwrapAwaitedExpression(root.callee);
	if (callee.type !== "MemberExpression") {
		return null;
	}

	const spy = resolve(callee.object);
	if (spy === null) {
		return null;
	}

	const target = state.spyTarget(spy);
	if (target === null) {
		return null;
	}

	return { calls, target };
}
