import type { AST } from "@angular/compiler";
import { ASTWithSource } from "@angular/compiler";

/** The expression that Angular wraps with its source text, or the expression itself when it is not wrapped. */
export function withoutSource(expression: AST): AST {
	if (hasSource(expression)) {
		return expression.ast;
	}

	return expression;
}

function hasSource(expression: AST): expression is ASTWithSource {
	return expression instanceof ASTWithSource;
}
