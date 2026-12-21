import type { AST, TmplAstLetDeclaration } from "@angular/compiler";
import type ts from "typescript";

import { expressionType } from "./expression-type";
import type { TemplateScope } from "./template-scope";

/**
 * The type of a `@let` value. A `@let` read before its declaration ends,
 * which Angular rejects, has no type: following such reads could loop, as in
 * `@let a = b; @let b = a;`.
 */
export function letType(declaration: TmplAstLetDeclaration, read: AST, scope: TemplateScope): ts.Type | null {
	if (read.sourceSpan.start < declaration.sourceSpan.end.offset) {
		return null;
	}

	return expressionType(declaration.value, scope);
}
