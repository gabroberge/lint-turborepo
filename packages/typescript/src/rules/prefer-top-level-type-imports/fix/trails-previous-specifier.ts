import { endOf, startOf } from "@gabroberge/oxlint-estree";
import type { Comment, SourceCode } from "@oxlint/plugins";

/**
 * Whether a comment after a comma belongs to the specifier before the comma:
 * it sits on the comma's line and nothing but comments follows it there, as
 * in `B, // about B`.
 */
export function trailsPreviousSpecifier(sourceCode: SourceCode, comment: Comment): boolean {
	const { text } = sourceCode;
	const before = sourceCode.getTokenBefore(comment);
	if (before?.value !== ",") {
		return false;
	}

	if (text.slice(endOf(before), startOf(comment)).includes("\n")) {
		return false;
	}

	const after = sourceCode.getTokenAfter(comment);
	if (after === null) {
		return true;
	}

	return text.slice(endOf(comment), startOf(after)).includes("\n");
}
