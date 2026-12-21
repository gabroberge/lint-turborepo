import type { AST } from "@angular/compiler";
import type ts from "typescript";

import { expressionType } from "./expression-type";
import type { TemplateScope } from "./template-scope";

/** The type of an expression that something is read from or called on, without `null` and `undefined`. */
export function receiverType(ast: AST, scope: TemplateScope): ts.Type | null {
	const type = expressionType(ast, scope);
	if (type === null) {
		return null;
	}

	return scope.checker.getNonNullableType(type);
}
