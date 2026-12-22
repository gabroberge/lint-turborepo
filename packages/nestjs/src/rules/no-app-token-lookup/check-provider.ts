import type { Context, ESTree } from "@oxlint/plugins";

import { globalEnhancerToken, providerEntry } from "../../module-metadata";
import { reportToken } from "./report-token";

export function checkProvider(context: Context, node: ESTree.ObjectExpression): void {
	const entry = providerEntry(context.sourceCode, node);
	if (entry.kind !== "provider" || entry.use !== "useFactory") {
		return;
	}

	for (const injected of entry.inject.entries) {
		const token = globalEnhancerToken(injected.token);
		if (token !== null) {
			reportToken(context, "injection", injected.node, token);
		}
	}
}
