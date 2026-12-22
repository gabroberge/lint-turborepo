import { constantString } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { resolvedPath } from "./resolved-path";
import type { RoutePath } from "./route-path";

/** The path one expression gives: resolved when it is a constant string of the file. */
export function expressionPath(sourceCode: SourceCode, expression: ESTree.Expression): RoutePath {
	const value = constantString(sourceCode, expression);
	if (value === null) {
		return { kind: "unresolved", node: expression };
	}

	return resolvedPath(expression, value);
}
