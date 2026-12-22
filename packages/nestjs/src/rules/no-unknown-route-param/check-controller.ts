import type { Context, ESTree } from "@oxlint/plugins";

import { controllerRoutes } from "../../controller-routes";
import { checkParam } from "./check-param";
import { namedParams } from "./param/named-params";
import { routeParameters } from "./route/route-parameters";

interface Options {
	ignoredParams?: string[];
}

export function checkController(context: Context, node: ESTree.Class): void {
	const { sourceCode } = context;

	const controller = controllerRoutes(sourceCode, node);
	if (controller === null) {
		return;
	}

	const ignored = ignoredParams(context);

	for (const handler of controller.handlers) {
		const declared = routeParameters(controller.prefixes, handler);

		for (const param of namedParams(sourceCode, handler.node)) {
			checkParam(context, param, declared, ignored);
		}
	}
}

function ignoredParams(context: Context): string[] {
	const options = context.options[0] as Options | undefined;

	return options?.ignoredParams ?? [];
}
