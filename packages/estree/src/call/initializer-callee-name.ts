import type { ESTree } from "@oxlint/plugins";

import { dottedName } from "../name/dotted-name";
import { unwrapExpression } from "../unwrap/unwrap-expression";

/**
 * The name of the function a field initializer calls directly, as
 * `dottedName` writes it: `inject` for `inject(Router)`, `input.required`
 * for `input.required<string>()`. Parentheses and type assertions around the
 * call or its callee are unwrapped. An access on the result of a call, a
 * deeper callee chain and a value that is not a call have none.
 */
export function initializerCalleeName(value: ESTree.Expression | null): string | null {
	if (value === null) {
		return null;
	}

	const expression = unwrapExpression(value);
	if (expression.type !== "CallExpression") {
		return null;
	}

	return dottedName(unwrapExpression(expression.callee));
}
