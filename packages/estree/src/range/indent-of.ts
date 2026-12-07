import { lineStartOf } from "./line-start-of";
import type { Ranged } from "./ranged";
import { startOf } from "./start-of";

/** The spaces and tabs before `node` on its line, or "" when code comes first. */
export function indentOf(text: string, node: Ranged): string {
	const start = startOf(node);
	const before = text.slice(lineStartOf(text, start), start);

	return /^[\t ]*$/u.test(before) ? before : "";
}
