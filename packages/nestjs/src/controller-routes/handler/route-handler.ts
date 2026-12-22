import type { ESTree } from "@oxlint/plugins";

import type { HttpMethod } from "../../order-routes";
import type { RoutePath } from "../path/route-path";
import type { RouteVersion } from "../version/route-version";

/** One HTTP method decorator of a handler. */
export interface HandlerRoute {
	decorator: ESTree.Decorator;
	/** `ALL` for `@All`. */
	method: HttpMethod;
	/** At least one path: the root when the decorator has no argument. */
	paths: RoutePath[];
}

/** An instance method of a controller that carries at least one HTTP method decorator. */
export interface RouteHandler {
	node: ESTree.MethodDefinition;
	/** One entry per HTTP method decorator, in source order. */
	routes: HandlerRoute[];
	/** The handler's `@Version`, otherwise the controller's version, `null` when neither is declared. */
	version: RouteVersion | null;
}
