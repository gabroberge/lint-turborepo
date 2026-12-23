import type { Context, ESTree } from "@oxlint/plugins";

import { controllerRoutes } from "../../controller-routes";
import { checkHandler } from "./check-handler";

export function checkController(context: Context, node: ESTree.Class, statusDecorators: ReadonlySet<string>): void {
	const controller = controllerRoutes(context.sourceCode, node);

	for (const handler of controller?.handlers ?? []) {
		checkHandler(context, handler, statusDecorators);
	}
}
