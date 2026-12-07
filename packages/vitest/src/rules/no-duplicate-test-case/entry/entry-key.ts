import { staticString, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { arrayKey } from "./array-key";
import { literalKey } from "./literal-key";
import { negatedNumberKey } from "./negated-number-key";
import { objectKey } from "./object-key";
import { stringKey } from "./string-key";

/**
 * Canonical text of a statically known entry, or null when the entry is not
 * comparable. Two entries are duplicates exactly when their keys are equal,
 * so the encoding must keep every distinction the runtime value has: each
 * kind of value is tagged, and strings are JSON-quoted.
 *
 * A static entry holds no function, so every `undefined` in it resolves from
 * the scope of the table call; `undefinedIsGlobal` is decided once there.
 */
export function entryKey(entry: ESTree.ArrayExpressionElement, undefinedIsGlobal: boolean): string | null {
	if (entry === null || entry.type === "SpreadElement") {
		return null;
	}

	const node = unwrapExpression(entry);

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
