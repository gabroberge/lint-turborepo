import type { AST } from "@angular/compiler";
import { ASTWithSource } from "@angular/compiler";

/** Whether the expression is a parsed expression with its source. `instanceof` alone narrows to `ASTWithSource<any>`. */
export function isWithSource(ast: AST): ast is ASTWithSource {
	return ast instanceof ASTWithSource;
}
