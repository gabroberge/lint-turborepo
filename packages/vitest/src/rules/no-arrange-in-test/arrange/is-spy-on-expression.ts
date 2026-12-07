import { callsInChain } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isSpyOnCall } from "../../../mock";

export function isSpyOnExpression(expression: ESTree.Expression): boolean {
	return callsInChain(expression).some(isSpyOnCall);
}
