import type { ESTree, SourceCode } from "@oxlint/plugins";

import { handlerRoute } from "./handler-route";
import type { HandlerRoute } from "./route-handler";

/** The routes the HTTP method decorators of a method declare, in source order. */
export function handlerRoutes(sourceCode: SourceCode, method: ESTree.MethodDefinition): HandlerRoute[] {
	return method.decorators.flatMap((decorator) => {
		const route = handlerRoute(sourceCode, decorator);
		if (route === null) {
			return [];
		}

		return [route];
	});
}
