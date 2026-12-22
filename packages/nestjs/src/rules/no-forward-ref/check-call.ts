import type { Context, ESTree } from "@oxlint/plugins";

import { forwardedExpression, isForwardRefCall } from "../../forward-ref";
import { forwardRefUse } from "./use/forward-ref-use";

const CYCLE_MESSAGES = { import: "circularImport", injection: "circularDependency", other: "circularDependency" };

const DIRECT_MESSAGES = { import: "importDirectly", injection: "injectDirectly" };

export function checkCall(context: Context, node: ESTree.CallExpression): void {
	if (!isForwardRefCall(context.sourceCode, node)) {
		return;
	}

	const use = forwardRefUse(context.sourceCode, node);
	const target = forwardedExpression(node);

	if (use === "other" || target?.type !== "Identifier") {
		context.report({ messageId: CYCLE_MESSAGES[use], node });

		return;
	}

	context.report({ data: { target: target.name }, messageId: DIRECT_MESSAGES[use], node });
}
