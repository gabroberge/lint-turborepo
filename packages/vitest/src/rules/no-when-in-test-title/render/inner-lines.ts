/**
 * The lines inside a multiline block, without the line break after `{` and
 * the blank line before `}`.
 */
export function innerLines(inner: string): string[] {
	const lines = inner.replace(/^\n/u, "").split("\n");
	if (lines.at(-1)?.trim() === "") {
		return lines.slice(0, -1);
	}

	return lines;
}
