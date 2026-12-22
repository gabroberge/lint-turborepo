import type { Context, ESTree } from "@oxlint/plugins";

import { controllerRoutes } from "../../controller-routes";
import { resolveMethodOrder } from "../../order-routes";
import { handlerFromMethod } from "./handler/handler-from-method";
import { reorderController } from "./reorder/reorder-controller";
import { methodOrderOption } from "./report/method-order-option";
import { reportUnorderedRoutes } from "./report/report-unordered-routes";

export function checkController(context: Context, node: ESTree.Class): void {
	const { sourceCode } = context;

	const controller = controllerRoutes(sourceCode, node);
	if (controller === null) {
		return;
	}

	const entries = controller.handlers.map((handler) => handlerFromMethod(handler, sourceCode));
	const rewrite = reorderController(entries, resolveMethodOrder(methodOrderOption(context)));

	reportUnorderedRoutes(context, node, rewrite);
}
