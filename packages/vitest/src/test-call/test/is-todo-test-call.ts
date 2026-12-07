import type { ESTree } from "@oxlint/plugins";

import { testCalleeChain } from "../callee/test-callee-chain";

export function isTodoTestCall(callee: ESTree.Node): boolean {
	return testCalleeChain(callee).modifiers.includes("todo");
}
