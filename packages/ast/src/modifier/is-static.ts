import type { Node } from "typescript";

import type { TypeScript } from "../typescript";
import { hasModifier } from "./has-modifier";

/** Whether the node is declared with `static`. */
export function isStatic(ts: TypeScript, node: Node): boolean {
	return hasModifier(ts, node, ts.SyntaxKind.StaticKeyword);
}
