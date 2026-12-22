import { classMemberName } from "@gabroberge/oxlint-estree";
import type { SourceCode } from "@oxlint/plugins";

import type { RouteHandler } from "../handler/route-handler";
import type { RouteVersion } from "../version/route-version";
import type { RouteSummary } from "./route-summary";
import { routeSummary } from "./route-summary";

export interface HandlerSummary {
	name: string | null;
	routes: RouteSummary[];
	version: RouteVersion | null;
}

/** A handler as plain data, named after its method. */
export function handlerSummary(sourceCode: SourceCode, handler: RouteHandler): HandlerSummary {
	return {
		name: classMemberName(handler.node),
		routes: handler.routes.map((route) => routeSummary(sourceCode, route)),
		version: handler.version
	};
}
