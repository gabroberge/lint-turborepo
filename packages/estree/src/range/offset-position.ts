import { lineStartOf } from "./line-start-of";

export interface Position {
	column: number;
	line: number;
}

/** The 1-based line and column of an offset in `text`. */
export function offsetPosition(text: string, offset: number): Position {
	return {
		column: offset - lineStartOf(text, offset) + 1,
		line: text.slice(0, offset).split("\n").length
	};
}
