import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { forwardedExpression, isForwardRefCall } from "../../forward-ref";

/**
 * The `X` of `forwardRef(() => X)`, where `forwardRef` is bound to the import
 * from `@nestjs/common` and its only argument is a function written in place
 * that only returns `X`. `null` for any other expression.
 */
export function forwardReference(sourceCode: SourceCode, expression: ESTree.Expression): ESTree.Expression | null {
	const node = unwrapExpression(expression);
	if (node.type !== "CallExpression" || !isForwardRefCall(sourceCode, node)) {
		return null;
	}

	return forwardedExpression(node);
}
