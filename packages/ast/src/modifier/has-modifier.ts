import type { Node, SyntaxKind } from "typescript";

import type { TypeScript } from "../typescript";

/** Whether the node carries the modifier of this kind, such as `ts.SyntaxKind.ReadonlyKeyword`. */
export function hasModifier(ts: TypeScript, node: Node, kind: SyntaxKind): boolean {
	if (!ts.canHaveModifiers(node)) {
		return false;
	}

	const modifiers = ts.getModifiers(node);
	if (!modifiers) {
		return false;
	}

	return modifiers.some((modifier) => modifier.kind === kind);
}
