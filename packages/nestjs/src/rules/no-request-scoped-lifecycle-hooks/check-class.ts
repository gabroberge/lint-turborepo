import type { Context, ESTree } from "@oxlint/plugins";

import { declaredScope } from "../../injection-scope";
import { lifecycleHooks } from "./hook/lifecycle-hooks";

export function checkClass(context: Context, node: ESTree.Class): void {
	if (declaredScope(context.sourceCode, node) !== "request") {
		return;
	}

	for (const hook of lifecycleHooks(node)) {
		context.report({ data: { hook: hook.name }, messageId: "hookNotCalled", node: hook.node.key });
	}
}
