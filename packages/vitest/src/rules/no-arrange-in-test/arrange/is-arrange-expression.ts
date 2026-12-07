import { callsInChain } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isArrangeCall } from "./is-arrange-call";

/** Mock configuration or `vi.fn` / `jest.fn` in the chain. Bare `spyOn` is separate. */
export function isArrangeExpression(expression: ESTree.Expression): boolean {
	return callsInChain(expression).some(isArrangeCall);
}
