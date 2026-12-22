import type { Context, ESTree } from "@oxlint/plugins";

import type { GlobalEnhancerToken } from "../../module-metadata";

export function reportToken(
	context: Context,
	messageId: "injection" | "lookup",
	node: ESTree.Node,
	token: GlobalEnhancerToken
): void {
	context.report({ data: { enhancer: token.enhancer, token: token.name }, messageId, node });
}
