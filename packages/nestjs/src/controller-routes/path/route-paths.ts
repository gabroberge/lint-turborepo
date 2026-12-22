import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { arrayPaths } from "./array-paths";
import { expressionPath } from "./expression-path";
import { resolvedPath } from "./resolved-path";
import type { RoutePath } from "./route-path";

/**
 * The paths a path argument declares: the root when it is missing, one per
 * element of an array literal, otherwise the one the expression gives.
 */
export function routePaths(sourceCode: SourceCode, argument: ESTree.Argument | undefined): RoutePath[] {
	if (argument === undefined) {
		return [resolvedPath(null, "")];
	}

	if (argument.type === "SpreadElement") {
		return [{ kind: "unresolved", node: argument.argument }];
	}

	const unwrapped = unwrapExpression(argument);
	if (unwrapped.type === "ArrayExpression") {
		return arrayPaths(sourceCode, unwrapped);
	}

	return [expressionPath(sourceCode, argument)];
}
