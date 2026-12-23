import { importedValue, unwrapExpression } from "@gabroberge/typescript-ast";
import type { ArrowFunction, Expression, FunctionExpression } from "typescript";

import { NEST_COMMON } from "../../nest-decorator";
import type { ProgramReader } from "./program-reader";

/**
 * The `X` of `forwardRef(() => X)` in a TypeScript program, the counterpart
 * of `forwardReference`: `forwardRef` is bound to the import from
 * `@nestjs/common` and its only argument is a function written in place that
 * only returns `X`. `null` for any other expression.
 */
export function forwardedReference(reader: ProgramReader, expression: Expression): Expression | null {
	const { checker, ts } = reader;
	const node = unwrapExpression(ts, expression);
	if (!ts.isCallExpression(node)) {
		return null;
	}

	const callee = importedValue(ts, checker, unwrapExpression(ts, node.expression));
	if (callee?.source !== NEST_COMMON || callee.name !== "forwardRef") {
		return null;
	}

	const [callback] = node.arguments;
	if (node.arguments.length !== 1 || callback === undefined) {
		return null;
	}

	if (!ts.isArrowFunction(callback) && !ts.isFunctionExpression(callback)) {
		return null;
	}

	return onlyReturn(reader, callback);
}

function onlyReturn(reader: ProgramReader, callback: ArrowFunction | FunctionExpression): Expression | null {
	const { ts } = reader;
	const { body } = callback;
	if (!ts.isBlock(body)) {
		return body;
	}

	const [statement] = body.statements;
	if (body.statements.length !== 1 || statement === undefined || !ts.isReturnStatement(statement)) {
		return null;
	}

	return statement.expression ?? null;
}
