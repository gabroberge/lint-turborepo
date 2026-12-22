import type { SourceCode } from "@oxlint/plugins";

import type { ControllerOptions } from "../controller/controller-options";
import type { RouteVersion } from "../version/route-version";
import type { PathSummary } from "./path-summary";
import { pathSummary } from "./path-summary";

export interface OptionsSummary {
	prefixes: PathSummary[];
	version: RouteVersion | null;
}

/** The options of a controller as plain data. */
export function optionsSummary(sourceCode: SourceCode, options: ControllerOptions): OptionsSummary {
	return {
		prefixes: options.prefixes.map((prefix) => pathSummary(sourceCode, prefix)),
		version: options.version
	};
}
