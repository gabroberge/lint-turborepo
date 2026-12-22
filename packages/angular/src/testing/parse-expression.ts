import type { AST } from "@angular/compiler";
import { ASTWithSource, Interpolation, parseTemplate, TmplAstBoundText } from "@angular/compiler";

/** The expression of the interpolation `{{ source }}`, as Angular parses it. */
export function parseExpression(source: string): AST {
	const [text] = parseTemplate(`{{ ${source} }}`, "component.ts").nodes;
	if (!(text instanceof TmplAstBoundText) || !(text.value instanceof ASTWithSource)) {
		throw new Error(`${source} is not an expression`);
	}

	const ast: unknown = text.value.ast;
	if (!(ast instanceof Interpolation) || ast.expressions[0] === undefined) {
		throw new Error(`${source} is not an expression`);
	}

	return ast.expressions[0];
}
