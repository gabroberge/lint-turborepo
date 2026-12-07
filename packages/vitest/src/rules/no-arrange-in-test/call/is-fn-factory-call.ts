import type { ESTree } from "@oxlint/plugins";

import { isViOrJestMethodCall } from "../../../mock";

export function isFnFactoryCall(node: ESTree.CallExpression): boolean {
	return isViOrJestMethodCall(node, "fn");
}
