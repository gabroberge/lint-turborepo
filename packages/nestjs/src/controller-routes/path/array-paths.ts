import type { ESTree, SourceCode } from "@oxlint/plugins";

import { expressionPath } from "./expression-path";
import type { RoutePath } from "./route-path";

/**
 * One path per element of a path array. A spread is one unresolved path, for
 * the paths it may add. An empty array and a hole are unresolved on the array.
 */
export function arrayPaths(sourceCode: SourceCode, array: ESTree.ArrayExpression): RoutePath[] {
	if (array.elements.length === 0) {
		return [{ kind: "unresolved", node: array }];
	}

	return array.elements.map((element): RoutePath => {
		if (element === null) {
			return { kind: "unresolved", node: array };
		}

		if (element.type === "SpreadElement") {
			return { kind: "unresolved", node: element.argument };
		}

		return expressionPath(sourceCode, element);
	});
}
