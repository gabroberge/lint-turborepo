import { ownedRange } from "@gabroberge/oxlint-estree";
import type { SourceCode } from "@oxlint/plugins";

import type { RouteHandler } from "../../../controller-routes";
import { leastSpecificPath } from "../../../order-routes";
import { applyPathArrayRewrite } from "../path-array/apply-path-array-rewrite";
import { pathArrayRewrite } from "../path-array/path-array-rewrite";
import type { ControllerEntry } from "./handler";
import { movableHttpRoute } from "./movable-http-route";

export function handlerFromMethod(routeHandler: RouteHandler, source: SourceCode): ControllerEntry {
	const route = movableHttpRoute(routeHandler.routes);
	if (route === null) {
		return { kind: "barrier" };
	}

	const fileText = source.getText();
	const rewrite = pathArrayRewrite(route.decorator, fileText, source);
	const [start, end] = ownedRange(source, routeHandler.node);
	const originalText = fileText.slice(start, end);

	return {
		kind: "handler",
		method: route.method,
		originalText,
		path: leastSpecificPath(route.paths),
		range: [start, end],
		reportNode: route.decorator,
		text: applyPathArrayRewrite(originalText, start, rewrite),
		unfixedArray: rewrite?.kind === "blocked"
	};
}
