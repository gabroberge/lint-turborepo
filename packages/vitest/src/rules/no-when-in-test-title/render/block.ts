import { commonIndent } from "./common-indent";
import { innerLines } from "./inner-lines";
import { reindentLines } from "./reindent-lines";

/**
 * A `{ ... }` body, reindented so its contents sit at `contentIndent` and the
 * closing `}` at `closeIndent`. A single-line block keeps its interior as-is.
 */
export function renderBlock(bodySource: string, contentIndent: string, closeIndent: string): string | null {
	if (!bodySource.startsWith("{") || !bodySource.endsWith("}")) {
		return null;
	}

	const inner = bodySource.slice(1, -1);
	if (!inner.includes("\n")) {
		return `{${inner}}`;
	}

	const lines = innerLines(inner);

	if (lines.every((line) => line.trim() === "")) {
		return "{}";
	}

	const rendered = reindentLines(lines, commonIndent(lines), contentIndent);
	if (rendered === null) {
		return null;
	}

	return `{\n${rendered.join("\n")}\n${closeIndent}}`;
}
