const LEADING_BLANKS = /^[ \t\r]*/u;

/**
 * The remainder of the line at `offset` is only whitespace, a trailing
 * comment, or empty. Anything else means the call is not the whole statement.
 */
export function restOfLineIsCommentOrEmpty(source: string, offset: number): boolean {
	const lineEnd = endOfLine(source, offset);
	const rest = source.slice(offset, lineEnd).replace(LEADING_BLANKS, "");
	if (rest === "" || rest.startsWith("//")) {
		return true;
	}

	if (!rest.startsWith("/*")) {
		return false;
	}

	// A block comment may span lines: only the text after it, on its last line, must be blank.
	const close = source.indexOf("*/", lineEnd - rest.length + 2);
	if (close === -1) {
		return false;
	}

	return source.slice(close + 2, endOfLine(source, close + 2)).trim() === "";
}

function endOfLine(source: string, from: number): number {
	const end = source.indexOf("\n", from);
	if (end === -1) {
		return source.length;
	}

	return end;
}
