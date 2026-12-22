import type { Node } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * Whether code under the node reads or writes a member of `this` by a key
 * that names no property statically, as `this[key]`. A string literal key,
 * as in `this["total"]`, names one.
 */
export function accessesThisDynamically(ts: TypeScript, node: Node): boolean {
	const visit = (child: Node): boolean => {
		if (
			ts.isElementAccessExpression(child) &&
			child.expression.kind === ts.SyntaxKind.ThisKeyword &&
			!ts.isStringLiteralLike(child.argumentExpression)
		) {
			return true;
		}

		return ts.forEachChild(child, visit) ?? false;
	};

	return visit(node);
}
