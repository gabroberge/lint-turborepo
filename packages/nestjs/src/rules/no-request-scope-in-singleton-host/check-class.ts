import type { Context, ESTree } from "@oxlint/plugins";

import { declaredScope } from "../../injection-scope";
import { checkPropagation } from "./check-propagation";
import { hostKind } from "./host/host-kind";

const SCOPED = { schedule: "scheduleScoped", strategy: "strategyScoped" } as const;

export function checkClass(context: Context, node: ESTree.Class): void {
	const kind = hostKind(context.sourceCode, node);
	if (kind === null) {
		return;
	}

	const scope = declaredScope(context.sourceCode, node);
	if (scope === "request") {
		context.report({ messageId: SCOPED[kind], node: node.id ?? node });

		return;
	}

	if (scope === "default") {
		checkPropagation(context, node, kind);
	}
}
