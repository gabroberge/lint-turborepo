import type { ESTree } from "@oxlint/plugins";

import type { HandlerRoute } from "../../../controller-routes";
import type { HttpMethod } from "../../../order-routes";
import { literalPaths } from "./literal-paths";

export interface MovableHttpRoute {
	decorator: ESTree.Decorator;
	method: HttpMethod;
	paths: string[];
}

/**
 * One method is one slot. Multiple HTTP decorators or a dynamic path cannot
 * be moved without splitting the method, so nearby handlers sort on either
 * side of it.
 */
export function movableHttpRoute(routes: readonly HandlerRoute[]): MovableHttpRoute | null {
	const [route] = routes;
	if (route === undefined || routes.length !== 1) {
		return null;
	}

	const paths = literalPaths(route.paths);
	if (paths === null) {
		return null;
	}

	return {
		decorator: route.decorator,
		method: route.method,
		paths
	};
}
