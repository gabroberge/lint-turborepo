import type { ESTree } from "@oxlint/plugins";

import { testCalleeChain } from "../callee/test-callee-chain";

export function describeFunctionName(callee: ESTree.Node): "describe" | null {
	const current = testCalleeChain(callee).base;

	if (current.type === "Identifier" && current.name === "describe") {
		return "describe";
	}

	return null;
}
