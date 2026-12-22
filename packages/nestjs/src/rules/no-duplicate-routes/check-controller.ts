import type { Context, ESTree } from "@oxlint/plugins";

import type { RoutePath } from "../../controller-routes";
import { controllerRoutes, routeText } from "../../controller-routes";
import { duplicatedRoutes } from "./duplicate/duplicated-routes";

export function checkController(context: Context, node: ESTree.Class): void {
	const { sourceCode } = context;

	const controller = controllerRoutes(sourceCode, node);
	if (controller === null) {
		return;
	}

	const prefix = shownPrefix(controller.prefixes);

	for (const { earlier, identity } of duplicatedRoutes(controller.handlers)) {
		context.report({
			data: {
				handler: sourceCode.getText(earlier.node.key),
				method: identity.route.method,
				route: routeText(prefix, identity.path.value)
			},
			messageId: "duplicateRoute",
			node: identity.route.decorator
		});
	}
}

function shownPrefix(prefixes: readonly RoutePath[]): string {
	const prefix = prefixes.find((candidate) => candidate.kind === "resolved");

	return prefix?.value ?? "";
}
