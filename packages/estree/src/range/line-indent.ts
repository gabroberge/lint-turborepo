import { lineStartOf } from "./line-start-of";
import type { Ranged } from "./ranged";
import { startOf } from "./start-of";

/**
 * The text before `node` on its line when it is only whitespace, or `null`
 * when code comes first: whether `node` starts its line. Whitespace is what
 * `String.prototype.trim` removes, so any Unicode space counts. Unlike
 * `indentOf`, which keeps only spaces and tabs and gives `""` either way.
 */
export function lineIndent(text: string, node: Ranged): string | null {
	const start = startOf(node);
	const before = text.slice(lineStartOf(text, start), start);
	if (before.trim() !== "") {
		return null;
	}

	return before;
}
