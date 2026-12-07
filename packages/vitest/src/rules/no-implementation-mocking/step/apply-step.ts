import type { ESTree } from "@oxlint/plugins";

import { isMockResetCall, mockValueMethod } from "../../../mock";
import type { Resolve } from "../binding/binding-key";
import type { MockKind, MockState } from "../state/create-mock-state";
import { applySideEffects } from "./apply-side-effects";
import type { SpyChain } from "./spy-chain-of";
import { spyChainOf } from "./spy-chain-of";
import { stepValues } from "./step-values";

interface SpySetup {
	assigned: ESTree.Node | null;
	chain: SpyChain;
}

/**
 * Apply one direct step of a hook or test. A step made only of spy chains is
 * replayed call by call; any other step only removes what it may have undone.
 */
export function applyStep(step: ESTree.Node, state: MockState, resolve: Resolve): void {
	const values = stepValues(step);
	const setups = values.flatMap((value): SpySetup[] => {
		const chain = spyChainOf(value.value, state, resolve);
		if (chain === null) {
			return [];
		}

		return [{ assigned: value.assigned, chain }];
	});

	if (setups.length === 0 || setups.length !== values.length) {
		applySideEffects(step, state, resolve);
	}

	for (const setup of setups) {
		applySpySetup(setup, state, resolve);
	}
}

function applySpyCall(call: ESTree.CallExpression, chain: SpyChain, state: MockState): void {
	if (isMockResetCall(call)) {
		state.reset(chain.target);
		return;
	}

	const method = mockValueMethod(call);
	if (chain.target !== null && method !== null) {
		state.mock(chain.target, mockKind(method));
	}
}

function applySpySetup(setup: SpySetup, state: MockState, resolve: Resolve): void {
	for (const call of setup.chain.calls) {
		applySpyCall(call, setup.chain, state);
	}

	if (setup.assigned === null) {
		return;
	}

	const spy = resolve(setup.assigned);
	if (spy === null) {
		return;
	}

	state.forgetBinding(spy);
	state.bindSpy(spy, setup.chain.target);
}

function mockKind(method: string): MockKind {
	if (method.endsWith("Once")) {
		return "once";
	}

	return "persistent";
}
