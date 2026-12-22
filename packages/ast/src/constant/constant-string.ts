import type { Expression, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";
import { unwrapExpression } from "../unwrap/unwrap-expression";
import { constantInitializer } from "./constant-initializer";

/**
 * The string an expression always evaluates to: a string literal, a template
 * literal, a `+` concatenation, or a name bound to a `const` of any file,
 * where every interpolation, operand and initializer is itself such a
 * string. Transparent wrappers are ignored.
 *
 * `null` for anything else: an enum or object member, a call, a parameter,
 * `let`, a number operand, a constant initialized with itself.
 */
export function constantString(ts: TypeScript, checker: TypeChecker, expression: Expression): string | null {
	return read(ts, checker, expression, new Set());
}

function joined(parts: readonly (string | null)[]): string | null {
	const strings = parts.filter((part) => part !== null);
	if (strings.length !== parts.length) {
		return null;
	}

	return strings.join("");
}

function read(
	ts: TypeScript,
	checker: TypeChecker,
	expression: Expression,
	followed: ReadonlySet<Expression>
): string | null {
	const node = unwrapExpression(ts, expression);
	const resolve = (part: Expression): string | null => read(ts, checker, part, followed);

	if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
		return node.text;
	}

	if (ts.isTemplateExpression(node)) {
		const spans = node.templateSpans.flatMap((span) => [resolve(span.expression), span.literal.text]);

		return joined([node.head.text, ...spans]);
	}

	if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
		return joined([resolve(node.left), resolve(node.right)]);
	}

	if (!ts.isIdentifier(node) && !ts.isPropertyAccessExpression(node)) {
		return null;
	}

	const initializer = constantInitializer(ts, checker, node);
	if (initializer === null || followed.has(initializer)) {
		return null;
	}

	return read(ts, checker, initializer, new Set([...followed, initializer]));
}
