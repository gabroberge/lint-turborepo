/** The offset of the first character on the line that contains `offset`. */
export function lineStartOf(text: string, offset: number): number {
	return text.lastIndexOf("\n", offset - 1) + 1;
}
