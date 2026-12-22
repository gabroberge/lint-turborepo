import { importedValue, isInlineFunction, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON } from "../../nest-decorator";

/**
 * The `X` of `forwardRef(() => X)`, where `forwardRef` is bound to the import
 * from `@nestjs/common` and its only argument is a function written in place
 * that only returns `X`. `null` for any other expression.
 */
export function forwardReference(sourceCode: SourceCode, expression: ESTree.Expression): ESTree.Expression | null {
	const node = unwrapExpression(expression);
	if (node.type !== "CallExpression") {
		return null;
	}

	const callee = importedValue(sourceCode, unwrapExpression(node.callee));
	if (callee?.source !== NEST_COMMON || callee.name !== "forwardRef") {
		return null;
	}

	const [callback] = node.arguments;
	if (node.arguments.length !== 1 || !isInlineFunction(callback)) {
		return null;
	}

	return returnedExpression(callback);
}

function returnedExpression(callback: FunctionNode): ESTree.Expression | null {
	const body = callback.body;
	if (body === null) {
		return null;
	}

	if (body.type !== "BlockStatement") {
		return body;
	}

	const [statement] = body.body;
	if (body.body.length !== 1 || statement?.type !== "ReturnStatement") {
		return null;
	}

	return statement.argument;
}
