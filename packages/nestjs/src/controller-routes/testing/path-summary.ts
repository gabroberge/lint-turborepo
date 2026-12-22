import type { SourceCode } from "@oxlint/plugins";

import type { RoutePath } from "../path/route-path";

export type PathSummary = string | { unresolved: string };

/** A path as plain data: its value when resolved, otherwise the source text that could not be read. */
export function pathSummary(sourceCode: SourceCode, path: RoutePath): PathSummary {
	if (path.kind === "resolved") {
		return path.value;
	}

	return { unresolved: sourceCode.getText(path.node) };
}
