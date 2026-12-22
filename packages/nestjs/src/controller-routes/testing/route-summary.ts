import type { SourceCode } from "@oxlint/plugins";

import type { HandlerRoute } from "../handler/route-handler";
import type { PathSummary } from "./path-summary";
import { pathSummary } from "./path-summary";

export interface RouteSummary {
	method: string;
	paths: PathSummary[];
}

/** A route of a handler as plain data. */
export function routeSummary(sourceCode: SourceCode, route: HandlerRoute): RouteSummary {
	return {
		method: route.method,
		paths: route.paths.map((path) => pathSummary(sourceCode, path))
	};
}
