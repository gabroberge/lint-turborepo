import type { ESTree } from "@oxlint/plugins";

import { testCalleeChain } from "../callee/test-callee-chain";

export function testFunctionName(callee: ESTree.Node): "it" | "test" | null {
	const current = testCalleeChain(callee).base;

	if (current.type === "Identifier" && (current.name === "it" || current.name === "test")) {
		return current.name;
	}

	return null;
}
