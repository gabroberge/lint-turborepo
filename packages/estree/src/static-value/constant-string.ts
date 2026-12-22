import type { ESTree, SourceCode } from "@oxlint/plugins";

import { staticString } from "../name/static-string";
import { constantInitializer } from "../scope/constant-initializer";
import { unwrapExpression } from "../unwrap/unwrap-expression";
import { concatenatedString } from "./concatenated-string";
import { templateParts } from "./template-parts";

/**
 * The string an expression always evaluates to where it is written, read from
 * the file alone: a string literal, a template literal, a `+` concatenation,
 * or a name bound to a `const` declared before it in the same file, where
 * every interpolation, operand and initializer is itself such a string.
 * Transparent wrappers (`as const`, `satisfies`, parentheses, `!`) are ignored.
 *
 * `null` for anything else: an imported name, an enum or object member, a
 * call, a parameter, `let`, a number operand.
 */
export function constantString(sourceCode: SourceCode, expression: ESTree.Expression): string | null {
	const node = unwrapExpression(expression);
	const resolve = (part: ESTree.Expression): string | null => constantString(sourceCode, part);

	if (node.type === "Identifier") {
		const initializer = constantInitializer(sourceCode, node);
		if (initializer === null) {
			return null;
		}

		return resolve(initializer);
	}

	if (node.type === "TemplateLiteral") {
		return concatenatedString(templateParts(node, resolve));
	}

	if (node.type === "BinaryExpression" && node.operator === "+") {
		return concatenatedString([resolve(node.left), resolve(node.right)]);
	}

	return staticString(node);
}
