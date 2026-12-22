import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { RouteVersion } from "../version/route-version";
import { handlerRoutes } from "./handler-routes";
import { handlerVersion } from "./handler-version";
import { isInstanceMethod } from "./is-instance-method";
import type { RouteHandler } from "./route-handler";

/**
 * The handler a class member declares, or `null` when it is not an instance
 * method with an HTTP method decorator. NestJS reads handlers from the
 * methods of the prototype, so static methods and fields declare none.
 */
export function memberHandler(
	sourceCode: SourceCode,
	member: ESTree.ClassElement,
	controllerVersion: RouteVersion | null
): RouteHandler | null {
	if (!isInstanceMethod(member)) {
		return null;
	}

	const routes = handlerRoutes(sourceCode, member);
	if (routes.length === 0) {
		return null;
	}

	return { node: member, routes, version: handlerVersion(sourceCode, member, controllerVersion) };
}
