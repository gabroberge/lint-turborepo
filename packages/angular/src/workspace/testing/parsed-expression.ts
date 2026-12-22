import type { AST } from "@angular/compiler";
import { ASTWithSource, parseTemplate, TmplAstIfBlock } from "@angular/compiler";

export interface ParsedExpression {
	ast: AST;
	/** The text that the parsed template writes for `node`. */
	textOf: (node: AST) => string;
}

/** The Angular expression `expression` writes, parsed as the condition of an `@if`. */
export function parsedExpression(expression: string): ParsedExpression {
	const template = `@if (${expression}) {}`;
	const [block] = parseTemplate(template, "component.ts").nodes;

	if (!(block instanceof TmplAstIfBlock)) {
		throw new TypeError(`${template} has no @if`);
	}

	const condition = block.branches[0]?.expression;

	if (condition === null || condition === undefined || !hasSource(condition)) {
		throw new TypeError(`${template} has no condition`);
	}

	return {
		ast: condition.ast,
		textOf: ({ sourceSpan }) => template.slice(sourceSpan.start, sourceSpan.end)
	};
}

function hasSource(expression: AST): expression is ASTWithSource {
	return expression instanceof ASTWithSource;
}
