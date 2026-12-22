import type { AST } from "@angular/compiler";
import { ASTWithSource, Interpolation, PropertyRead, TmplAstBoundText, parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { unwrapTemplateExpression } from "./unwrap-template-expression";

function hasSource(expression: AST): expression is ASTWithSource {
	return expression instanceof ASTWithSource;
}

/** The first expression the interpolation of `template` writes. */
function interpolated(template: string): AST {
	const { ast } = textValue(template);

	if (!isInterpolation(ast)) {
		throw new Error("The template is not an interpolation");
	}

	const [expression] = ast.expressions;

	if (expression === undefined) {
		throw new Error("The interpolation has no expression");
	}

	return expression;
}

function isInterpolation(expression: AST): expression is Interpolation {
	return expression instanceof Interpolation;
}

/** The expression of the text `{{ … }}` of `template`, as Angular parses it, source wrapper included. */
function textValue(template: string): ASTWithSource {
	const [text] = parseTemplate(template, "template.html").nodes;

	if (!(text instanceof TmplAstBoundText) || !hasSource(text.value)) {
		throw new Error("The template is not an interpolation");
	}

	return text.value;
}

describe(unwrapTemplateExpression, () => {
	it("gives the expression that parentheses surround", () => {
		expect.assertions(1);

		expect(unwrapTemplateExpression(interpolated("{{ ((count)) }}"))).toBeInstanceOf(PropertyRead);
	});

	it("gives the expression that a source wrapper holds", () => {
		expect.assertions(1);

		expect(unwrapTemplateExpression(textValue("{{ count }}"))).toBeInstanceOf(Interpolation);
	});

	it("gives an expression that wraps nothing as it is", () => {
		expect.assertions(1);

		const expression = interpolated("{{ count }}");

		expect(unwrapTemplateExpression(expression)).toBe(expression);
	});
});
