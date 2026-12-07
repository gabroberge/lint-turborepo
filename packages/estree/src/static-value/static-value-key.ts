import type { ESTree } from "@oxlint/plugins";

import { staticString } from "../name/static-string";
import { unwrapExpression } from "../unwrap/unwrap-expression";
import { arrayKey } from "./array-key";
import { literalKey } from "./literal-key";
import { negatedNumberKey } from "./negated-number-key";
import { objectKey } from "./object-key";
import { stringKey } from "./string-key";

/**
 * Canonical key of a statically known value, or null when the expression is
 * not comparable. Two expressions have equal keys exactly when they spell the
 * same value as written, so the encoding keeps every distinction the runtime
 * value has: each kind of value is tagged, and strings are JSON-quoted.
 *
 * - Formatting, comments, quote style, and transparent wrappers (`as const`,
 *   `satisfies`, parentheses, `!`) are ignored. A template literal with no
 *   interpolation is the string it spells.
 * - Numbers compare by value (`1`, `1.0`, `0x1` are equal), except that `0`
 *   and `-0` differ. Only `-` applied to a number literal is folded.
 * - Bigints compare by their written digits.
 * - Arrays compare element by element. Objects compare property by property
 *   in written order, so key order is part of the value; `a` and `"a"` are the
 *   same key.
 * - Identifiers other than `undefined`, interpolated templates, regular
 *   expressions, calls, functions, spreads, holes, computed or numeric keys,
 *   methods, accessors, and any other expression are not comparable.
 *
 * `undefinedIsGlobal` says whether `undefined` read where the expression
 * stands is the global value; when it is not, `undefined` is not comparable.
 * A static value holds no function, so one answer covers the whole expression.
 */
export function staticValueKey(expression: ESTree.Expression, undefinedIsGlobal: boolean): string | null {
	const node = unwrapExpression(expression);

	if (node.type === "Literal") {
		return literalKey(node);
	}

	if (node.type === "TemplateLiteral") {
		return stringKey(staticString(node));
	}

	if (node.type === "Identifier" && node.name === "undefined" && undefinedIsGlobal) {
		return "undefined";
	}

	if (node.type === "UnaryExpression") {
		return negatedNumberKey(node);
	}

	if (node.type === "ArrayExpression") {
		return arrayKey(node, undefinedIsGlobal);
	}

	if (node.type === "ObjectExpression") {
		return objectKey(node, undefinedIsGlobal);
	}

	return null;
}
