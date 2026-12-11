import { identifierName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * Whether a callee is the identifier `expect`, through transparent wrappers.
 * A member such as `foo.expect` or `expect.soft` is not.
 */
export function isExpectCallee(callee: ESTree.Node): boolean {
	return identifierName(unwrapExpression(callee)) === "expect";
}
