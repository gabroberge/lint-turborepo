import type { Node } from "typescript";

import type { TypeScript } from "../typescript";
import { hasModifier } from "./has-modifier";

/** Whether the node is declared with `export`. */
export function isExported(ts: TypeScript, node: Node): boolean {
	return hasModifier(ts, node, ts.SyntaxKind.ExportKeyword);
}
