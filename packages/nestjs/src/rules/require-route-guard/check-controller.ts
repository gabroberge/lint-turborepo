import type { Context, ESTree } from "@oxlint/plugins";

import { controllerRoutes } from "../../controller-routes";
import { declaresGuard } from "./guard/declares-guard";

export function checkController(context: Context, node: ESTree.Class, accepted: ReadonlySet<string>): void {
	const { sourceCode } = context;

	// A controller inherits the guards of the class it extends, which the file may not show.
	if (node.superClass !== null || declaresGuard(sourceCode, node.decorators, accepted)) {
		return;
	}

	for (const handler of controllerRoutes(sourceCode, node)?.handlers ?? []) {
		if (declaresGuard(sourceCode, handler.node.decorators, accepted)) {
			continue;
		}

		context.report({
			data: { handler: sourceCode.getText(handler.node.key) },
			messageId: "noGuard",
			node: handler.node.key
		});
	}
}
